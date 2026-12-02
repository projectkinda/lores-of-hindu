import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SageDetail } from '@/components/ui/icons';
import { color, type } from '@/theme';

export default function Sage() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { paddingTop: insets.top }]}>
      <SageDetail width={112} height={112} color={color.text} />
      <Text style={[type.kicker, { color: color.dim, marginTop: 20 }]}>Coming soon</Text>
      <Text style={[type.section, { color: color.text, marginTop: 4 }]}>Ask the Sage</Text>
      <Text style={[type.body, { color: color.dim, textAlign: 'center', maxWidth: 300, marginTop: 6 }]}>
        Bring your own question. Get an answer from the texts, with the verse it comes from.
      </Text>
    </View>
  );
}
const s = StyleSheet.create({ wrap: { flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 } });
