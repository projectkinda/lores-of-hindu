import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCopy } from '@/i18n';
import { color, type } from '@/theme';

export default function Library() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  return (
    <View style={[s.wrap, { paddingTop: insets.top + 16 }]}>
      <Text style={[type.largeTitle, { color: color.text }]}>{c.library}</Text>
      <Text style={[type.body, { color: color.dim, marginTop: 12 }]}>{c.libraryEmpty}</Text>
    </View>
  );
}
const s = StyleSheet.create({ wrap: { flex: 1, backgroundColor: color.bg, paddingHorizontal: 20 } });
