import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { copy } from '@/i18n';
import { color, type } from '@/theme';

export default function Library() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { paddingTop: insets.top + 16 }]}>
      <Text style={[type.largeTitle, { color: color.text }]}>{copy.library}</Text>
      <Text style={[type.body, { color: color.dim, marginTop: 12 }]}>{copy.libraryEmpty}</Text>
    </View>
  );
}
const s = StyleSheet.create({ wrap: { flex: 1, backgroundColor: color.bg, paddingHorizontal: 20 } });
