// Story rows shared by the Library tab and the full Saved / History screens.
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SaveButton } from '@/components/SaveButton';
import { Art } from '@/components/ui/Art';
import { PressableScale } from '@/components/ui/PressableScale';
import { Story } from '@/data/stories';
import { useCopy, useType } from '@/i18n';
import { HistoryRow as HistoryData, useHistory, useSaves, useStories } from '@/lib/api';
import { color, type } from '@/theme';

export type HistoryItem = HistoryData & { story: Story };

/** my_saves joined with the cached stories feed, newest first. */
export function useSavedStories() {
  const q = useSaves();
  const { data: stories = [] } = useStories();
  const items = (q.data ?? []).flatMap(r => stories.filter(x => x.id === r.storyId).slice(0, 1));
  return { ...q, items };
}

/** listening_progress joined with the cached stories feed, most recent first. */
export function useHistoryStories() {
  const q = useHistory();
  const { data: stories = [] } = useStories();
  const items: HistoryItem[] = (q.data ?? []).flatMap(r => {
    const story = stories.find(x => x.id === r.storyId);
    return story ? [{ ...r, story }] : [];
  });
  return { ...q, items };
}

/** Saved story: opens the episode; the bookmark on the right unsaves it. */
export function SavedRow({ story, last }: { story: Story; last?: boolean }) {
  const c = useCopy();
  const t = useType();
  return (
    <View style={s.li}>
      <PressableScale onPress={() => router.push(`/story/${story.id}`)} accessibilityRole="button"
        accessibilityLabel={`${story.title}, ${c.minutesA11y(story.minutes)}`} style={s.open}>
        <Art story={story} style={s.art} />
        <View style={[s.tx, last && s.noRule]}>
          <Text style={[t.cardTitle, { color: color.text }]} numberOfLines={2}>{story.title}</Text>
          <Text style={[type.meta, { color: color.dim, marginTop: 3 }]}>{c.ep(story.episode)} · {c.min(story.minutes)}</Text>
        </View>
      </PressableScale>
      <SaveButton storyId={story.id} />
    </View>
  );
}

/** History entry: time left, or Finished. */
export function HistoryRow({ item, last }: { item: HistoryItem; last?: boolean }) {
  const c = useCopy();
  const t = useType();
  const { story, positionSec, completed } = item;
  const left = Math.max(1, Math.ceil(story.minutes - positionSec / 60));
  const status = completed ? c.finished : c.timeLeft(c.min(left));
  return (
    <PressableScale onPress={() => router.push(`/story/${story.id}`)} accessibilityRole="button"
      accessibilityLabel={`${story.title}, ${status}`} style={s.open}>
      <Art story={story} style={s.art} />
      <View style={[s.tx, last && s.noRule]}>
        <Text style={[t.cardTitle, { color: color.text }]} numberOfLines={2}>{story.title}</Text>
        <Text style={[type.meta, { color: color.dim, marginTop: 3 }]}>{status}</Text>
      </View>
    </PressableScale>
  );
}

const s = StyleSheet.create({
  li: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  art: { width: 64, height: 64, borderRadius: 14 },
  tx: { flex: 1, minWidth: 0, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.hair },
  noRule: { borderBottomWidth: 0 },
});
