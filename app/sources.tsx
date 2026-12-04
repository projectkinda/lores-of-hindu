import { ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/Settings';
import { useCopy } from '@/i18n';
import { color, gutter, type } from '@/theme';

// Static page. TODO: replace the placeholder copy in i18n (sourcesBody) with the real text.
export default function Sources() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: gutter, paddingBottom: insets.bottom + 40, gap: 16 }}>
      <ScreenHeader title={c.aboutSources} />
      {c.sourcesBody.map((p, i) => <Text key={i} style={[type.body, { color: color.dim }]}>{p}</Text>)}
    </ScrollView>
  );
}
