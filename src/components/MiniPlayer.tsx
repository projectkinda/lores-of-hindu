import { router, usePathname } from 'expo-router';
import { Play } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_BOTTOM, TAB_BAR_HEIGHT } from '@/components/TabBar';
import { Art } from '@/components/ui/Art';
import { Glass } from '@/components/ui/Glass';
import { PressableScale } from '@/components/ui/PressableScale';
import { useCopy, useType } from '@/i18n';
import { useInProgress, useStories } from '@/lib/api';
import { useAppStore } from '@/store/useAppStore';
import { color, type } from '@/theme';

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

/** "Continue" mini player. Only for a returning user, on Home and Browse. */
export function MiniPlayer() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const c = useCopy();
  const t = useType();
  const isNewUser = useAppStore(x => x.isNewUser);
  const { data: progress } = useInProgress();
  const { data: stories } = useStories();
  const story = stories?.find(x => x.id === progress?.storyId);
  const total = (story?.minutes ?? 0) * 60;
  const secondsLeft = Math.max(total - (progress?.positionSec ?? 0), 0);
  const fraction = total ? Math.min((progress?.positionSec ?? 0) / total, 1) : 0;

  const onHome = pathname === '/';
  const onBrowse = pathname === '/browse';
  if (isNewUser || !progress || !story || !(onHome || onBrowse)) return null;

  // Home: sits right above the floating tab bar. Browse has no tab bar.
  const bottom = onHome ? insets.bottom + TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 8 : insets.bottom + 16;
  return (
    <View pointerEvents="box-none" style={[s.wrap, { bottom }]}>
      <PressableScale accessibilityRole="button" accessibilityLabel={c.continueA11y(story.title)} onPress={() => router.push(`/story/${story.id}`)}>
        <Glass tint="rgba(34,32,30,0.78)" intensity={60} style={s.card}>
          <Art story={story} style={s.thumb} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[t.cardTitle, { fontSize: 15, color: color.text }]} numberOfLines={1}>{story.title}</Text>
            <Text style={[type.meta, { fontSize: 13, color: color.dim }]}>{c.timeLeft(fmt(secondsLeft))}</Text>
          </View>
          <View style={s.play}><Play size={22} weight="fill" color={color.text} /></View>
          <View style={[s.prog, { width: `${fraction * 100}%` }]} />
        </Glass>
      </PressableScale>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, zIndex: 15 },
  card: { height: 64, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8 },
  thumb: { width: 48, height: 48, borderRadius: 12 },
  play: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  prog: { position: 'absolute', left: 0, bottom: 0, height: 2, backgroundColor: color.accent },
});
