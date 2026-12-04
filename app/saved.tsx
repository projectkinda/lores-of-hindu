import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, ScreenHeader } from '@/components/ui/Settings';
import { useCopy } from '@/i18n';
import { color, gutter } from '@/theme';

// TODO: list saved stories once the saves RPC exists. Until then this is always the empty state.
export default function Saved() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: gutter, paddingBottom: insets.bottom + 40 }}>
      <ScreenHeader title={c.saved} />
      <EmptyState title={c.savedEmpty} body={c.savedEmptyBody} />
    </ScrollView>
  );
}
