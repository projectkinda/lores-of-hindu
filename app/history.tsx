import { router } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { Art } from '@/components/ui/Art';
import { PressableScale } from '@/components/ui/PressableScale';
import { EmptyState, ScreenHeader } from '@/components/ui/Settings';
import { useCopy, useType } from '@/i18n';
import { useHistory, useStories } from '@/lib/api';
import { color, gutter, type } from '@/theme';

/** Stories the user has started or finished, most recent first (listening_progress). */
export default function History() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();
  const { data: rows, isPending, isError, refetch } = useHistory();
  const { data: stories = [] } = useStories();
  const items = (rows ?? []).flatMap(r => {
    const story = stories.find(x => x.id === r.storyId);
    return story ? [{ ...r, story }] : [];
  });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: gutter, paddingBottom: insets.bottom + 120 }}>
      <ScreenHeader title={c.history} />
      {isError ? <ErrorCard retry={refetch} />
        : isPending ? <ActivityIndicator color={color.dim} style={{ marginTop: 40 }} />
        : items.length === 0 ? <EmptyState title={c.historyEmpty} body={c.historyEmptyBody} />
        : items.map(({ story, positionSec, completed }, i) => {
          const left = Math.max(1, Math.ceil(story.minutes - positionSec / 60));
          const status = completed ? c.finished : c.timeLeft(c.min(left));
          return (
            <PressableScale key={story.id} onPress={() => router.push(`/story/${story.id}`)} accessibilityRole="button"
              accessibilityLabel={`${story.title}, ${status}`} style={s.li}>
              <Art story={story} style={{ width: 64, height: 64, borderRadius: 14 }} />
              <View style={[s.tx, i === items.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={[t.cardTitle, { color: color.text }]} numberOfLines={2}>{story.title}</Text>
                <Text style={[type.meta, { color: color.dim, marginTop: 3 }]}>{status}</Text>
              </View>
            </PressableScale>
          );
        })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  li: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  tx: { flex: 1, minWidth: 0, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.hair },
});
