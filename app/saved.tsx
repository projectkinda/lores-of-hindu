import { router } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { SaveButton } from '@/components/SaveButton';
import { Art } from '@/components/ui/Art';
import { PressableScale } from '@/components/ui/PressableScale';
import { EmptyState, ScreenHeader } from '@/components/ui/Settings';
import { useCopy, useType } from '@/i18n';
import { useSaves, useStories } from '@/lib/api';
import { color, gutter, type } from '@/theme';

/** Saved stories, newest first: my_saves joined with the cached stories feed. */
export default function Saved() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();
  const { data: saves, isPending, isError, refetch } = useSaves();
  const { data: stories = [] } = useStories();
  const items = (saves ?? []).flatMap(r => {
    const story = stories.find(x => x.id === r.storyId);
    return story ? [story] : [];
  });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: gutter, paddingBottom: insets.bottom + 40 }}>
      <ScreenHeader title={c.saved} />
      {isError ? <ErrorCard retry={refetch} />
        : isPending ? <ActivityIndicator color={color.dim} style={{ marginTop: 40 }} />
        : items.length === 0 ? <EmptyState title={c.savedEmpty} body={c.savedEmptyBody} />
        : items.map((story, i) => (
          <View key={story.id} style={s.li}>
            <PressableScale onPress={() => router.push(`/story/${story.id}`)} accessibilityRole="button"
              accessibilityLabel={`${story.title}, ${c.minutesA11y(story.minutes)}`} style={s.open}>
              <Art story={story} style={{ width: 64, height: 64, borderRadius: 14 }} />
              <View style={[s.tx, i === items.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={[t.cardTitle, { color: color.text }]} numberOfLines={2}>{story.title}</Text>
                <Text style={[type.meta, { color: color.dim, marginTop: 3 }]}>{c.ep(story.episode)} · {c.min(story.minutes)}</Text>
              </View>
            </PressableScale>
            <SaveButton storyId={story.id} />
          </View>
        ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  li: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  tx: { flex: 1, minWidth: 0, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.hair },
});
