import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookmarkSimple, PaperPlaneTilt, Play } from 'phosphor-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, LayoutChangeEvent, Pressable, StyleSheet, Text, View, ViewToken } from 'react-native';
import Animated, { Easing, FadeInDown, LinearTransition, ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { TAB_BAR_BOTTOM, TAB_BAR_HEIGHT } from '@/components/TabBar';
import { Art } from '@/components/ui/Art';
import { PressableScale } from '@/components/ui/PressableScale';
import { Story } from '@/data/stories';
import { useStories } from '@/lib/api';
import { areaLabels, feelingLabels } from '@/i18n';
import { color, font, gutter, type } from '@/theme';

// A reel stays clean (just the title) until the viewer has stayed on it this long.
// Then the tags, the hook and the Listen button appear.
const REVEAL_MS = 30_000;

const hooks = [
  'A moment of doubt can reveal the duty that was hidden beneath certainty.',
  'A gift of loyalty can become both a crown and a lifelong debt.',
  'The fear of an outcome can pull the mind away from the work in front of it.',
  'Silence in the face of wrong can shape every choice that follows.',
];

export default function Reels() {
  const { data: stories = [], isError, refetch } = useStories();
  const [viewportHeight, setViewportHeight] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const onLayout = (e: LayoutChangeEvent) => setViewportHeight(e.nativeEvent.layout.height);
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken<Story>[] }) => {
    const next = viewableItems.find(v => v.isViewable)?.index;
    if (next != null) setActiveIndex(next);
  }).current;
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 75 }).current;
  const reveal = useCallback((id: string) => setRevealed(prev => (prev.has(id) ? prev : new Set(prev).add(id))), []);

  if (isError) return <View style={s.screen}><ErrorCard retry={refetch} /></View>;

  return (
    <View style={s.screen} onLayout={onLayout}>
      {viewportHeight > 0 && (
        <FlatList
          data={stories}
          keyExtractor={x => x.id}
          renderItem={({ item, index }) => (
            <Reel story={item} index={index} height={viewportHeight} active={index === activeIndex} revealed={revealed.has(item.id)} onReveal={() => reveal(item.id)} />
          )}
          pagingEnabled
          snapToInterval={viewportHeight}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          bounces={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          initialNumToRender={2}
          windowSize={3}
          getItemLayout={(_, i) => ({ length: viewportHeight, offset: viewportHeight * i, index: i })}
        />
      )}
    </View>
  );
}

function Reel({ story, index, height, active, revealed, onReveal }: { story: Story; index: number; height: number; active: boolean; revealed: boolean; onReveal: () => void }) {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(revealed ? 1 : 0);

  // Fill the top bar over REVEAL_MS while this reel is on screen, then reveal the details.
  useEffect(() => {
    if (revealed) { progress.value = 1; return; }
    if (!active) { cancelAnimation(progress); progress.value = 0; return; }
    progress.value = 0;
    progress.value = withTiming(1, { duration: REVEAL_MS, easing: Easing.linear });
    const t = setTimeout(onReveal, REVEAL_MS);
    return () => { clearTimeout(t); cancelAnimation(progress); };
  }, [active, revealed, onReveal, progress]);

  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const bottom = insets.bottom + TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 20; // sit above the floating tab bar
  const motion = ReduceMotion.System;

  return (
    <View style={{ height }}>
      <Art story={story} style={StyleSheet.absoluteFill} />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,.45)', 'rgba(0,0,0,0)']} locations={[0, 1]} style={[s.fill, { height: 160 }]} />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,.55)', 'rgba(0,0,0,.88)']} locations={[0, 0.55, 1]} style={[s.fill, { top: undefined, height: height * 0.6 }]} />

      {/* top: one slim progress bar toward the reveal */}
      <View pointerEvents="none" style={[s.top, { top: insets.top + 10 }]}>
        <View style={s.track}><Animated.View style={[s.fillBar, barStyle]} /></View>
        <Text style={[type.cardTitle, s.shadow, { color: color.text, marginTop: 12 }]}>Reels</Text>
      </View>

      {/* right rail */}
      <View style={[s.rail, { bottom }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Save ${story.title}`} hitSlop={8} style={s.railBtn}>
          <BookmarkSimple size={28} weight="bold" color={color.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Share ${story.title}`} hitSlop={8} style={s.railBtn}>
          <PaperPlaneTilt size={28} weight="bold" color={color.text} />
        </Pressable>
      </View>

      {/* bottom: title always; details only after the reveal */}
      <Animated.View layout={LinearTransition.duration(300).reduceMotion(motion)} style={[s.info, { bottom }]}>
        <Text style={[font('700'), s.title, s.shadow]} numberOfLines={2}>{story.title}</Text>
        <Text style={[type.meta, s.shadow, { color: 'rgba(245,242,237,0.72)', marginTop: 4 }]}>
          {story.minutes} min{story.gita ? ` · Gita ${story.gita}` : ''}
        </Text>

        {revealed && (
          <Animated.View entering={FadeInDown.duration(400).reduceMotion(motion)} style={{ marginTop: 14 }}>
            <View style={s.tags}>
              {story.areas.slice(0, 2).map(a => <Tag key={a} label={areaLabels[a]} />)}
              {story.feelings.slice(0, 1).map(f => <Tag key={f} label={feelingLabels[f]} />)}
            </View>
            <Text style={[type.body, { color: 'rgba(245,242,237,0.78)', marginTop: 10, maxWidth: 320 }]}>{hooks[index % hooks.length]}</Text>
            <PressableScale accessibilityRole="button" accessibilityLabel={`Listen to ${story.title}`} onPress={() => router.push(`/story/${story.id}`)} style={s.listen}>
              <Play size={18} weight="fill" color={color.ink} />
              <Text style={[font('700'), { fontSize: 16, color: color.ink }]}>Listen <Text style={{ fontWeight: '500', color: 'rgba(17,17,17,0.55)' }}>{story.minutes} min</Text></Text>
            </PressableScale>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

function Tag({ label }: { label: string }) {
  return <View style={s.tag}><Text style={[type.tag, { color: color.text }]}>{label}</Text></View>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  top: { position: 'absolute', left: gutter, right: gutter },
  track: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.28)', overflow: 'hidden' },
  fillBar: { height: 3, backgroundColor: color.text },
  shadow: { textShadowColor: 'rgba(0,0,0,0.45)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  rail: { position: 'absolute', right: 10, gap: 8, alignItems: 'center' },
  railBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  info: { position: 'absolute', left: gutter, right: 76 },
  title: { color: color.text, fontSize: 24, lineHeight: 29, letterSpacing: -0.4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { height: 28, paddingHorizontal: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', justifyContent: 'center' },
  listen: { marginTop: 16, height: 50, alignSelf: 'flex-start', paddingLeft: 20, paddingRight: 24, borderRadius: 999, backgroundColor: color.text, flexDirection: 'row', alignItems: 'center', gap: 10 },
});
