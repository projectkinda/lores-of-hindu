// Building blocks for list screens (Profile, Saved, History, Sources). Every label may wrap:
// nothing here sets a fixed height or numberOfLines, so large device font sizes never clip.
import { router } from 'expo-router';
import { CaretLeft, CaretRight } from 'phosphor-react-native';
import { Children, isValidElement, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCopy, useType } from '@/i18n';
import { color, font, radius, type } from '@/theme';

/** Back button + large title, for pushed screens. */
export function ScreenHeader({ title }: { title: string }) {
  const c = useCopy();
  const t = useType();
  return (
    <View style={{ marginBottom: 24 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={c.back} onPress={() => router.back()} style={s.back}>
        <CaretLeft size={20} weight="bold" color={color.text} />
      </Pressable>
      <Text style={[t.largeTitle, { color: color.text, marginTop: 16 }]} accessibilityRole="header">{title}</Text>
    </View>
  );
}

/** Titled card of rows, separated by hairlines. */
export function Group({ title, footer, children }: { title?: string; footer?: ReactNode; children: ReactNode }) {
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={{ marginBottom: 28 }}>
      {title && <Text style={[font('600'), s.groupTitle]} accessibilityRole="header">{title}</Text>}
      <View style={s.card}>
        {rows.map((row, i) => (
          <View key={i} style={i > 0 && s.sep}>{row}</View>
        ))}
      </View>
      {footer && <View style={s.footer}>{footer}</View>}
    </View>
  );
}

/** One row: optional icon, label, and either a trailing control or a chevron when it opens something. */
export function Row({ icon, label, onPress, trailing, chevron = !!onPress, danger, a11yRole = 'button' }: {
  icon?: ReactNode; label: string; onPress?: () => void; trailing?: ReactNode; chevron?: boolean; danger?: boolean;
  a11yRole?: 'button' | 'link';
}) {
  const body = (
    <>
      {icon}
      <Text style={[type.body, { flex: 1, color: danger ? color.danger : color.text }]}>{label}</Text>
      {trailing}
      {chevron && <CaretRight size={16} weight="bold" color={color.faint} />}
    </>
  );
  if (!onPress) return <View style={s.row}>{body}</View>;
  return (
    <Pressable accessibilityRole={a11yRole} accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: color.s2 }]}>
      {body}
    </Pressable>
  );
}

/** Centred empty state. The title takes the full width (see the Hindi title rule in theme.ts). */
export function EmptyState({ title, body }: { title: string; body: string }) {
  const t = useType();
  return (
    <View style={s.empty}>
      <Text style={[t.section, { color: color.text, textAlign: 'center', alignSelf: 'stretch' }]}>{title}</Text>
      <Text style={[type.body, { color: color.dim, textAlign: 'center', maxWidth: 300 }]}>{body}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.s1, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  groupTitle: { fontSize: 15, color: color.dim, marginBottom: 10, marginLeft: 4 },
  card: { backgroundColor: color.s1, borderRadius: radius.md, overflow: 'hidden' },
  footer: { paddingHorizontal: 4, paddingTop: 10 },
  sep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.hair },
  row: { minHeight: 56, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 14 },
  empty: { paddingVertical: 64, paddingHorizontal: 16, alignItems: 'center', gap: 8 },
});
