import { router } from 'expo-router';
import { Play } from 'phosphor-react-native';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { ProfileButton } from '@/components/ProfileButton';
import { HistoryRow, SavedRow, useHistoryStories, useSavedStories } from '@/components/StoryRows';
import { TAB_BAR_BOTTOM, TAB_BAR_HEIGHT } from '@/components/TabBar';
import { Art } from '@/components/ui/Art';
import { SectionHeader } from '@/components/ui/Parts';
import { PressableScale } from '@/components/ui/PressableScale';
import { EmptyState } from '@/components/ui/Settings';
import { useCopy, useType } from '@/i18n';
import { useInProgress, useStories } from '@/lib/api';
import { color, gutter, radius, type } from '@/theme';

/** Rows shown per section; the rest are one tap away on the full Saved / History screens. */
const PREVIEW = 4;

/**
 * The user's stories, in stacked sections like Home: Continue listening, then Saved, then
 * History. Works for guests. A brand new user sees one empty state instead of three empty sections.
 */
export default function Library() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();
  const saved = useSavedStories();
  const history = useHistoryStories();
  const { data: progress } = useInProgress();
  const { data: stories } = useStories();
  const current = stories?.find(x => x.id === progress?.storyId);

  const loading = saved.isPending || history.isPending;
  const failed = saved.isError && history.isError;
  const empty = !current && saved.items.length === 0 && history.items.length === 0;

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[s.pad, s.titleRow]}>
          <Text style={[t.largeTitle, { color: color.text, flex: 1 }]} accessibilityRole="header">{c.library}</Text>
          <ProfileButton />
        </View>

        {failed ? <View style={s.pad}><ErrorCard retry={() => { saved.refetch(); history.refetch(); }} /></View>
          : loading ? <ActivityIndicator color={color.dim} style={{ marginTop: 40 }} />
          : empty ? <View style={s.pad}><EmptyState title={c.libraryEmpty} body={c.libraryEmptyBody} /></View>
          : (
            <View style={{ gap: 32 }}>
              {current && progress && (
                <View>
                  <SectionHeader title={c.continueListening} />
                  <View style={s.pad}><ContinueCard storyId={current.id} positionSec={progress.positionSec} /></View>
                </View>
              )}

              <View>
                <SectionHeader title={c.saved} count={saved.items.length || undefined}
                  onPress={saved.items.length > PREVIEW ? () => router.push('/saved') : undefined} />
                <View style={s.pad}>
                  {saved.items.length === 0
                    ? <Text style={[type.body, { color: color.dim }]}>{c.savedNone}</Text>
                    : saved.items.slice(0, PREVIEW).map((story, i, a) => <SavedRow key={story.id} story={story} last={i === a.length - 1} />)}
                </View>
              </View>

              <View>
                <SectionHeader title={c.history}
                  onPress={history.items.length > PREVIEW ? () => router.push('/history') : undefined} />
                <View style={s.pad}>
                  {history.items.length === 0
                    ? <Text style={[type.body, { color: color.dim }]}>{c.historyNone}</Text>
                    : history.items.slice(0, PREVIEW).map((item, i, a) => <HistoryRow key={item.story.id} item={item} last={i === a.length - 1} />)}
                </View>
              </View>
            </View>
          )}
      </ScrollView>
      {/* Rows scroll under the status bar; keep the clock readable. */}
      <View pointerEvents="none" style={[s.statusBar, { height: insets.top }]} />
    </View>
  );
}

/** The episode the user is partway through, with how far they got. */
function ContinueCard({ storyId, positionSec }: { storyId: string; positionSec: number }) {
  const c = useCopy();
  const t = useType();
  const { data: stories } = useStories();
  const story = stories?.find(x => x.id === storyId);
  if (!story) return null;
  const total = story.minutes * 60;
  const fraction = total ? Math.min(positionSec / total, 1) : 0;
  const left = Math.max(1, Math.ceil((total - positionSec) / 60));
  return (
    <PressableScale onPress={() => router.push(`/story/${story.id}`)} accessibilityRole="button"
      accessibilityLabel={c.continueA11y(story.title)} style={s.card}>
      <Art story={story} style={s.cardArt} />
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <Text style={[type.meta, { color: color.dim }]}>{c.ep(story.episode)}</Text>
        <Text style={[t.cardTitle, { color: color.text }]} numberOfLines={2}>{story.title}</Text>
        <Text style={[type.meta, { color: color.dim }]}>{c.timeLeft(c.min(left))}</Text>
      </View>
      <View style={s.play}><Play size={20} weight="fill" color={color.ink} /></View>
      <View style={s.track}><View style={[s.fill, { width: `${fraction * 100}%` }]} /></View>
    </PressableScale>
  );
}

const s = StyleSheet.create({
  pad: { paddingHorizontal: gutter },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, paddingBottom: 16, borderRadius: radius.md, backgroundColor: color.s1, overflow: 'hidden' },
  cardArt: { width: 72, height: 72, borderRadius: 14 },
  play: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.text, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: color.hair },
  fill: { height: 3, backgroundColor: color.accent }, // same progress accent as the mini player
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: 'rgba(11,11,10,0.94)' },
});
