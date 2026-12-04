import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SageDetail } from '@/components/ui/icons';
import { useCopy, useType } from '@/i18n';
import { color, type } from '@/theme';

export default function Sage() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();
  return (
    <View style={[s.wrap, { paddingTop: insets.top }]}>
      <SageDetail width={112} height={112} color={color.text} />
      <Text style={[type.kicker, { color: color.dim, marginTop: 20 }]}>{c.comingSoon}</Text>
      {/* Full width with centred text, not shrink-wrapped: see the story screen title. */}
      <Text style={[t.section, { color: color.text, marginTop: 4, textAlign: 'center', alignSelf: 'stretch' }]}>{c.askSage}</Text>
      <Text style={[type.body, { color: color.dim, textAlign: 'center', maxWidth: 300, marginTop: 6 }]}>
        {c.sageBody}
      </Text>
    </View>
  );
}
const s = StyleSheet.create({ wrap: { flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 } });
