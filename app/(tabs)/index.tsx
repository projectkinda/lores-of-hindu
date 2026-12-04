import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookmarkSimple, Play, User } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { TAB_BAR_BOTTOM, TAB_BAR_HEIGHT } from '@/components/TabBar';
import { Art } from '@/components/ui/Art';
import { Glass } from '@/components/ui/Glass';
import { DiyaFill, SageDetail, Sun } from '@/components/ui/icons';
import { HRow, Poster, SectionHeader, ScrimBottom, StoryCard } from '@/components/ui/Parts';
import { PressableScale } from '@/components/ui/PressableScale';
import { Area, Feeling, Story } from '@/data/stories';
import { useHomeLayout, useJoinSageWaitlist, useProfile, useStories } from '@/lib/api';
import { useAppStore } from '@/store/useAppStore';
import { color, font, gutter, radius, type } from '@/theme';

const AREA_LABEL: Record<Area, string> = { work: 'Work', love: 'Love', family: 'Family', money: 'Money', health: 'Health' };
const AREAS = Object.keys(AREA_LABEL) as Area[];
const SITUATIONS: { key: Feeling; title: string }[] = [
  { key: 'stuck', title: 'Feeling stuck' },
  { key: 'unfair', title: 'Treated unfairly' },
  { key: 'anxious', title: 'Anxious about results' },
];
const HERO_HEIGHT = 540;

const goStory = (s: Story) => router.push(`/story/${s.id}`);

export default function Home() {
  const insets = useSafeAreaInsets();
  const { data: stories, isLoading, isError, refetch } = useStories();
  const { language, cycleLanguage, isNewUser, toggleHomeState, setFilters } = useAppStore();
  const { data: profile } = useProfile();
  // Section titles come from home_layout_for (translated server-side); the rows themselves stay fixed.
  const { data: layout, isLoading: layoutLoading } = useHomeLayout();
  const sectionTitle = (kind: string, match?: [string, string]) =>
    layout?.find(x => x.kind === kind && (!match || x.config?.[match[0]] === match[1]))?.title ?? undefined;
  const streak = profile?.streak_count ?? 0;
  const joinSage = useJoinSageWaitlist();
  const [joined, setJoined] = useState(false);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => { scrollY.value = e.contentOffset.y; });
  // iOS-style scroll edge: fade content under the status bar once the hero has scrolled past.
  const edgeStyle = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [380, 420], [0, 1], Extrapolation.CLAMP) }));

  if (isLoading || layoutLoading) return <View style={s.center}><ActivityIndicator color={color.text} /></View>;
  if (isError || !stories) return <View style={[s.center, { paddingTop: insets.top }]}><ErrorCard retry={refetch} /></View>;

  const browse = (area: Area | null, feeling: Feeling | null) => { setFilters(area, feeling); router.push('/browse'); };
  if (stories.length === 0) return <View style={[s.center, { paddingTop: insets.top }]}><ErrorCard retry={refetch} /></View>;
  const hero = isNewUser ? stories[0] : (stories[1] ?? stories[0]);
  const kicker = isNewUser ? `Start here · Episode ${hero.episode}` : `Featured · ${hero.seasonTitle}, Episode ${hero.episode}`;
  const hook = hero.hook ?? "For when you're stuck and can't decide. Then, what the Gita says.";
  const areas = AREAS.filter(a => stories.some(x => x.areas.includes(a)));
  const seasons = [...new Set(stories.map(x => x.season))].map(slug => {
    const eps = stories.filter(x => x.season === slug);
    return { slug, title: eps[0].seasonTitle, eps };
  });
  const bottomPad = insets.bottom + TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 100; // clear the bar + mini player

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad }}>
        {/* HERO */}
        <View style={{ height: HERO_HEIGHT }}>
          <Art story={hero} sceneIndex={1} motif="bow" style={StyleSheet.absoluteFill} />
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(11,11,10,.35)', 'rgba(11,11,10,0)', 'rgba(11,11,10,0)', 'rgba(11,11,10,.75)', color.bg]}
            locations={[0, 0.22, 0.45, 0.78, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[s.topbar, { top: insets.top + 4 }]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Profile" hitSlop={4}>
              <Glass style={s.gbtnRound}><User size={20} weight="bold" color={color.text} /></Glass>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable accessibilityRole="button" accessibilityLabel="Change language" onPress={cycleLanguage} hitSlop={4}>
                <Glass style={s.gbtn}><Text style={[s.gbtnText, language === 'हि' && { fontFamily: 'NotoSansDevanagari_600SemiBold' }]}>{language}</Text></Glass>
              </Pressable>
              {/* Not tappable; long-press is a hidden dev toggle for New user / In progress. */}
              <Pressable accessible accessibilityLabel={`${streak} day streak`} onLongPress={__DEV__ ? toggleHomeState : undefined}>
                <Glass style={s.gbtn}>
                  <DiyaFill width={18} height={18} color={color.accent} />
                  <Text style={s.gbtnText}>{streak}</Text>
                </Glass>
              </Pressable>
            </View>
          </View>
          <View style={s.heroBody}>
            <Text style={[type.kicker, { color: color.dim, letterSpacing: 0.1 }]}>{kicker}</Text>
            <Text style={[type.heroTitle, { color: color.text }]}>{hero.title}</Text>
            <Text style={[type.body, { color: 'rgba(245,242,237,0.72)', maxWidth: 320, lineHeight: 23 }]}>{hook}</Text>
            <View style={s.actions}>
              <PressableScale accessibilityRole="button" accessibilityLabel={`Listen, ${hero.minutes} minutes`} onPress={() => goStory(hero)} style={s.play}>
                <Play size={18} weight="fill" color={color.ink} />
                <Text style={[font('700'), { fontSize: 16, color: color.ink }]}>Listen <Text style={{ fontWeight: '500', color: 'rgba(17,17,17,0.55)' }}>{hero.minutes} min</Text></Text>
              </PressableScale>
              <Pressable accessibilityRole="button" accessibilityLabel="Save" hitSlop={4}>
                <Glass style={[s.gbtnRound, { width: 50, height: 50 }]}><BookmarkSimple size={20} weight="bold" color={color.text} /></Glass>
              </Pressable>
            </View>
          </View>
        </View>

        {/* CONTENT */}
        <View style={{ paddingTop: 32, gap: 36 }}>
          {SITUATIONS.map(r => (
            <View key={r.key}>
              <SectionHeader title={sectionTitle('feeling_row', ['feeling', r.key]) ?? r.title} onPress={() => browse(null, r.key)} />
              <HRow data={stories.filter(x => x.feelings.includes(r.key))} width={272} render={x => <StoryCard story={x} onPress={() => goStory(x)} />} />
            </View>
          ))}
          <View>
            <SectionHeader title={sectionTitle('areas') ?? "What's it about"} onPress={() => browse(null, null)} />
            <HRow data={areas} width={148} render={a => <AreaTile area={a} count={stories.filter(x => x.areas.includes(a)).length} index={AREAS.indexOf(a)} onPress={() => browse(a, null)} />} />
          </View>
          {seasons.map(se => (
            <View key={se.slug}>
              <SectionHeader title={se.title} count={se.eps.length} icon={<View style={{ opacity: 0.56 }}><Sun width={22} height={22} color={color.text} /></View>} />
              <HRow data={se.eps} width={156} render={x => <Poster story={x} onPress={() => goStory(x)} />} />
            </View>
          ))}

          {/* ASK THE SAGE */}
          <View style={s.sage}>
            <View style={s.sageHero}>
              <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
                <Defs>
                  <RadialGradient id="halo" cx="50%" cy="55%" rx="50%" ry="50%" fx="50%" fy="55%">
                    <Stop offset="0" stopColor="#2e2b28" stopOpacity="1" /><Stop offset="1" stopColor={color.s1} stopOpacity="0" />
                  </RadialGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#halo)" />
              </Svg>
              <SageDetail width={112} height={112} color={color.text} />
            </View>
            <View style={s.sageBody}>
              <Text style={[type.kicker, { color: color.dim }]}>Coming soon</Text>
              <Text style={[type.section, { color: color.text, letterSpacing: -0.4 }]}>{sectionTitle('sage_teaser') ?? 'Ask the Sage'}</Text>
              <Text style={[font('400'), { fontSize: 15, lineHeight: 22, color: color.dim }]}>Bring your own question. Get an answer from the texts, with the verse it comes from.</Text>
              {joined
                ? <Text style={[s.pillText, { color: color.dim, marginTop: 12, height: 44, lineHeight: 44 }]}>We'll let you know</Text>
                : <PressableScale accessibilityRole="button" disabled={joinSage.isPending} onPress={() => joinSage.mutate(undefined, { onSuccess: () => setJoined(true) })} style={s.pill}>
                    <Text style={s.pillText}>Notify me</Text>
                  </PressableScale>}
            </View>
          </View>
        </View>
      </Animated.ScrollView>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { bottom: undefined, height: 104 }, edgeStyle]}>
        <LinearGradient colors={[color.bg, 'rgba(11,11,10,.92)', 'rgba(11,11,10,0)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

function AreaTile({ area, count, index, onPress }: { area: Area; count: number; index: number; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`${AREA_LABEL[area]}, ${count} ${count === 1 ? 'story' : 'stories'}`} style={{ width: 148, height: 104, borderRadius: radius.md, overflow: 'hidden' }}>
      <Art sceneIndex={index + 7} motif="" style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}><ScrimBottom from={0.3} to={0.7} /></View>
      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 10 }}>
        <Text style={[font('700'), { fontSize: 17, lineHeight: 20, color: color.text, letterSpacing: -0.2 }]}>{AREA_LABEL[area]}</Text>
        <Text style={[type.meta, { fontSize: 13, color: 'rgba(245,242,237,0.72)' }]}>{count} {count === 1 ? 'story' : 'stories'}</Text>
      </View>
    </PressableScale>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center' },
  topbar: { position: 'absolute', left: gutter, right: gutter, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 },
  gbtn: { height: 40, minWidth: 40, borderRadius: 999, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  gbtnRound: { width: 40, height: 40, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  gbtnText: { ...font('600'), fontSize: 15, color: color.text },
  heroBody: { position: 'absolute', left: gutter, right: gutter, bottom: 8, gap: 8, zIndex: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  play: { height: 50, paddingLeft: 20, paddingRight: 24, borderRadius: 999, backgroundColor: color.text, flexDirection: 'row', alignItems: 'center', gap: 10 },
  sage: { marginHorizontal: gutter, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: color.s1 },
  sageHero: { height: 176, alignItems: 'center', justifyContent: 'center', paddingTop: 12 },
  sageBody: { padding: 20, gap: 6 },
  pill: { marginTop: 12, alignSelf: 'flex-start', height: 44, paddingHorizontal: 20, borderRadius: 999, backgroundColor: color.s2, justifyContent: 'center' },
  pillText: { ...font('600'), fontSize: 15, color: color.text },
});
