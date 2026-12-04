import { useEvent } from 'expo';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { BookmarkSimple, PaperPlaneTilt, Play } from 'phosphor-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, LayoutChangeEvent, Pressable, StyleSheet, Text, View, ViewToken } from 'react-native';
import Animated, { Easing, FadeInDown, LinearTransition, ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { TAB_BAR_BOTTOM, TAB_BAR_HEIGHT } from '@/components/TabBar';
import { Art } from '@/components/ui/Art';
import { PressableScale } from '@/components/ui/PressableScale';
import { Story } from '@/data/stories';
import { Reel as ReelItem, useReels, useStories } from '@/lib/api';
import { useCopy, useType } from '@/i18n';
import { color, font, gutter, type } from '@/theme';

// A reel stays clean until the viewer has stayed on it this long.
// Then the tags, the clip's line and the Listen button appear.
const REVEAL_MS = 30_000;

export default function Reels() {
  const copy = useCopy();
  const t = useType();
  const { data: reels, isPending, isFetching, refetch } = useReels();
  // Only used to dress a reel with its story's art, length and tags. The feed itself is reels_feed_for.
  const { data: stories } = useStories();
  const [viewportHeight, setViewportHeight] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [focused, setFocused] = useState(false);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));

  const onLayout = (e: LayoutChangeEvent) => setViewportHeight(e.nativeEvent.layout.height);
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken<ReelItem>[] }) => {
    const next = viewableItems.find(v => v.isViewable)?.index;
    if (next != null) setActiveIndex(next);
  }).current;
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 75 }).current;
  const reveal = useCallback((id: string) => setRevealed(prev => (prev.has(id) ? prev : new Set(prev).add(id))), []);

  if (isPending) return <View style={[s.screen, s.center]}><ActivityIndicator color={color.text} /></View>;
  // No data at all means the load failed. A failed refresh keeps showing the reels we already have.
  if (!reels) return <View style={[s.screen, s.center]}><ErrorCard retry={refetch} /></View>;
  if (reels.length === 0) {
    return (
      <View style={[s.screen, s.center, { paddingHorizontal: gutter }]}>
        <Text style={[t.section, { color: color.text, textAlign: 'center' }]}>{copy.reelsEmpty}</Text>
        <Text style={[type.body, { color: color.dim, textAlign: 'center', marginTop: 8 }]}>{copy.reelsEmptyBody}</Text>
        <PressableScale accessibilityRole="button" accessibilityLabel={copy.retry} disabled={isFetching} onPress={() => refetch()} style={[s.listen, { alignSelf: 'center' }]}>
          <Text style={[font('700'), { fontSize: 16, color: color.ink, paddingLeft: 4 }]}>{copy.retry}</Text>
        </PressableScale>
      </View>
    );
  }

  return (
    <View style={s.screen} onLayout={onLayout}>
      {viewportHeight > 0 && (
        <FlatList
          data={reels}
          keyExtractor={x => x.id}
          renderItem={({ item, index }) => (
            <Reel reel={item} story={stories?.find(x => x.id === item.story_id)} related={relatedStory(item, stories)} index={index} height={viewportHeight}
              active={index === activeIndex} focused={focused} revealed={revealed.has(item.id)} onReveal={reveal} />
          )}
          extraData={[activeIndex, focused, revealed, stories]}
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

/** A quote reel has no story of its own: its reveal leads to the episode that teaches the same Gita verse. */
function relatedStory(reel: ReelItem, stories?: Story[]) {
  if (reel.story_id || !reel.gita) return undefined;
  return stories?.find(x => x.gita === reel.gita);
}

function Reel({ reel, story, related, index, height, active, focused, revealed, onReveal }: {
  reel: ReelItem; story?: Story; related?: Story; index: number; height: number;
  active: boolean; focused: boolean; revealed: boolean; onReveal: (id: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();
  const progress = useSharedValue(revealed ? 1 : 0);

  // Fill the top bar over REVEAL_MS while this reel is on screen (and the Reels tab is open), then reveal
  // the details. Leaving, by swiping or switching tabs, starts the count over. onReveal must be stable:
  // a new function each render would restart the count on every re-render of the list.
  const seen = active && focused;
  const id = reel.id;
  useEffect(() => {
    if (revealed) { progress.value = 1; return; }
    if (!seen) { cancelAnimation(progress); progress.value = 0; return; }
    progress.value = 0;
    progress.value = withTiming(1, { duration: REVEAL_MS, easing: Easing.linear });
    const t = setTimeout(() => onReveal(id), REVEAL_MS);
    return () => { clearTimeout(t); cancelAnimation(progress); };
  }, [seen, revealed, id, onReveal, progress]);

  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const bottom = insets.bottom + TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 20; // sit above the floating tab bar
  const motion = ReduceMotion.System;

  const isQuote = reel.kind === 'quote';
  const heading = isQuote ? reel.text : (reel.story_title ?? reel.text);
  const gita = reel.gita && !reel.attribution?.includes(reel.gita) ? c.gita(reel.gita) : null;
  const meta = (isQuote
    ? [reel.attribution, gita]
    : [story && c.min(story.minutes), reel.story_episode != null && c.episode(reel.story_episode), gita, reel.attribution]
  ).filter(Boolean).join(' · ');
  const caption = !isQuote && heading !== reel.text ? reel.text : null;
  // What the reveal offers: the reel's own story, or for a quote the episode on the same verse.
  const about = story ?? related;
  const storyId = reel.story_id ?? about?.id;
  const open = storyId ? () => router.push(`/story/${storyId}`) : undefined;

  return (
    <View style={{ height }}>
      {/* The generated scene stays underneath, so a quote has a backdrop and a clip has one while loading. */}
      <Art story={story} sceneIndex={story ? undefined : (reel.story_episode ?? index + 2)} style={StyleSheet.absoluteFill} />
      {!isQuote && reel.media_url && <Clip uri={reel.media_url} playing={active && focused} />}
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,.45)', 'rgba(0,0,0,0)']} locations={[0, 1]} style={[s.fill, { height: 160 }]} />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,.55)', 'rgba(0,0,0,.88)']} locations={[0, 0.55, 1]} style={[s.fill, { top: undefined, height: height * 0.6 }]} />

      {/* top: one slim progress bar toward the reveal */}
      <View pointerEvents="none" style={[s.top, { top: insets.top + 10 }]}>
        <View style={s.track}><Animated.View style={[s.fillBar, barStyle]} /></View>
        <Text style={[t.cardTitle, s.shadow, { color: color.text, marginTop: 12 }]}>{c.reels}</Text>
      </View>

      {/* right rail */}
      <View style={[s.rail, { bottom }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${c.save}: ${heading}`} hitSlop={8} style={s.railBtn}>
          <BookmarkSimple size={28} weight="bold" color={color.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`${c.share}: ${heading}`} hitSlop={8} style={s.railBtn}>
          <PaperPlaneTilt size={28} weight="bold" color={color.text} />
        </Pressable>
      </View>

      {/* bottom: quote or title always; details only after the reveal */}
      <Animated.View layout={LinearTransition.duration(300).reduceMotion(motion)} style={[s.info, { bottom }]}>
        <Pressable disabled={!open} onPress={open} accessibilityRole={open ? 'link' : undefined}>
          <Text style={[t.reelTitle, s.title, s.shadow]} numberOfLines={isQuote ? 8 : 2}>{heading}</Text>
          {!!meta && <Text style={[type.meta, s.shadow, { color: 'rgba(245,242,237,0.72)', marginTop: isQuote ? 8 : 4 }]}>{meta}</Text>}
        </Pressable>

        {revealed && (
          <Animated.View entering={FadeInDown.duration(400).reduceMotion(motion)}>
            {about && (
              <View style={[s.tags, { marginTop: 14 }]}>
                {about.areas.slice(0, 2).map(a => <Tag key={a} label={c.areas[a]} />)}
                {about.feelings.slice(0, 1).map(f => <Tag key={f} label={c.feelings[f]} />)}
              </View>
            )}
            {caption && <Text style={[type.body, { color: 'rgba(245,242,237,0.78)', marginTop: 10, maxWidth: 320 }]}>{caption}</Text>}
            {open && (
              <PressableScale accessibilityRole="button" accessibilityLabel={c.listenTo(reel.story_title ?? about?.title ?? heading)} onPress={open} style={s.listen}>
                <Play size={18} weight="fill" color={color.ink} />
                <Text style={[font('700'), { fontSize: 16, color: color.ink }]}>{c.listen}{about && <Text style={{ fontWeight: '500', color: 'rgba(17,17,17,0.55)' }}> {c.min(about.minutes)}</Text>}</Text>
              </PressableScale>
            )}
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

/** Full-bleed looping video. Plays only while its reel is on screen and the tab is focused. */
function Clip({ uri, playing }: { uri: string; playing: boolean }) {
  const copy = useCopy();
  const player = useVideoPlayer(uri, p => { p.loop = true; });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [playing, player]);

  if (status === 'error') {
    return (
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, s.center]}>
        <PressableScale accessibilityRole="button" onPress={() => { player.replaceAsync(uri).then(() => { if (playing) player.play(); }).catch(() => {}); }} style={s.tag}>
          <Text style={[type.tag, { color: color.text }]}>{copy.clipError} · {copy.retry}</Text>
        </PressableScale>
      </View>
    );
  }
  // textureView: a SurfaceView would not clip or layer correctly inside a paging list on Android.
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} surfaceType="textureView" pointerEvents="none" />;
}

function Tag({ label }: { label: string }) {
  return <View style={s.tag}><Text style={[type.tag, { color: color.text }]}>{label}</Text></View>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  top: { position: 'absolute', left: gutter, right: gutter },
  track: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.28)', overflow: 'hidden' },
  fillBar: { height: 3, backgroundColor: color.text },
  shadow: { textShadowColor: 'rgba(0,0,0,0.45)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  rail: { position: 'absolute', right: 10, gap: 8, alignItems: 'center' },
  railBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  info: { position: 'absolute', left: gutter, right: 76 },
  title: { color: color.text },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { height: 28, paddingHorizontal: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', justifyContent: 'center' },
  listen: { marginTop: 16, height: 50, alignSelf: 'flex-start', paddingLeft: 20, paddingRight: 24, borderRadius: 999, backgroundColor: color.text, flexDirection: 'row', alignItems: 'center', gap: 10 },
});
