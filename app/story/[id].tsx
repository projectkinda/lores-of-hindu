import { router, useLocalSearchParams } from 'expo-router';
import { CaretLeft } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCopy, useType } from '@/i18n';
import { useStory } from '@/lib/api';
import { color, type } from '@/theme';

// Player is out of scope for now: this stub just proves navigation works.
export default function StoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const copy = useCopy();
  const t = useType();
  const { data } = useStory(id);
  return (
    <View style={[s.wrap, { paddingTop: insets.top + 8 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={copy.back} onPress={() => router.back()} style={s.back}>
        <CaretLeft size={20} weight="bold" color={color.text} />
      </Pressable>
      <View style={s.center}>
        {/* Full width, not shrink-wrapped: Android measures a shrink-wrapped Devanagari title narrower than
            it draws, so the last word wrapped into a line the box had no room for. */}
        <Text style={[t.heroTitle, { color: color.text, textAlign: 'center', alignSelf: 'stretch' }]}>{data?.title ?? copy.story}</Text>
        <Text style={[type.body, { color: color.dim, textAlign: 'center', marginTop: 10 }]}>{copy.playerPlaceholder}</Text>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: color.bg, paddingHorizontal: 20 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.s1, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
});
