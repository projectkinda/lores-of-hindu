import { ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { SavedRow, useSavedStories } from '@/components/StoryRows';
import { EmptyState, ScreenHeader } from '@/components/ui/Settings';
import { useCopy } from '@/i18n';
import { color, gutter } from '@/theme';

/** All saved stories, newest first. */
export default function Saved() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const { items, isPending, isError, refetch } = useSavedStories();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: gutter, paddingBottom: insets.bottom + 40 }}>
      <ScreenHeader title={c.saved} />
      {isError ? <ErrorCard retry={refetch} />
        : isPending ? <ActivityIndicator color={color.dim} style={{ marginTop: 40 }} />
        : items.length === 0 ? <EmptyState title={c.savedEmpty} body={c.savedEmptyBody} />
        : items.map((story, i) => <SavedRow key={story.id} story={story} last={i === items.length - 1} />)}
    </ScrollView>
  );
}
