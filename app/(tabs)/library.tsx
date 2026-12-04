import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCopy, useType } from '@/i18n';
import { color, type } from '@/theme';

export default function Library() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();
  return (
    <View style={[s.wrap, { paddingTop: insets.top + 16 }]}>
      <Text style={[t.largeTitle, { color: color.text }]}>{c.library}</Text>
      <Text style={[type.body, { color: color.dim, marginTop: 12 }]}>{c.libraryEmpty}</Text>
    </View>
  );
}
const s = StyleSheet.create({ wrap: { flex: 1, backgroundColor: color.bg, paddingHorizontal: 20 } });
