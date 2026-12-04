import { ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { HistoryRow, useHistoryStories } from '@/components/StoryRows';
import { EmptyState, ScreenHeader } from '@/components/ui/Settings';
import { useCopy } from '@/i18n';
import { color, gutter } from '@/theme';

/** Everything the user has started or finished, most recent first. */
export default function History() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const { items, isPending, isError, refetch } = useHistoryStories();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: gutter, paddingBottom: insets.bottom + 120 }}>
      <ScreenHeader title={c.history} />
      {isError ? <ErrorCard retry={refetch} />
        : isPending ? <ActivityIndicator color={color.dim} style={{ marginTop: 40 }} />
        : items.length === 0 ? <EmptyState title={c.historyEmpty} body={c.historyEmptyBody} />
        : items.map((item, i) => <HistoryRow key={item.story.id} item={item} last={i === items.length - 1} />)}
    </ScrollView>
  );
}
