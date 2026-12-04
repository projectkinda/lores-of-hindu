import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { ReactElement } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '@/components/ui/Glass';
import { Grantham, Reels, Sage, Temple } from '@/components/ui/icons';
import { useCopy } from '@/i18n';
import { color, type } from '@/theme';

export const TAB_BAR_HEIGHT = 64; // 52 item + 2 * 6 padding
export const TAB_BAR_BOTTOM = 28;

const icons: Record<string, (p: { c: string }) => ReactElement> = {
  index: ({ c }) => <Temple width={28} height={28} color={c} />,
  reels: ({ c }) => <Reels width={28} height={28} color={c} />,
  library: ({ c }) => <Grantham width={28} height={28} color={c} />,
  sage: ({ c }) => <Sage width={28} height={28} color={c} />,
};
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const labels: Record<string, string> = { index: c.tabHome, reels: c.tabReels, library: c.tabLibrary, sage: c.tabSage };
  const { width } = useWindowDimensions();
  const minWidth = width < 360 ? 66 : width < 400 ? 76 : 84;
  return (
    <View pointerEvents="box-none" style={[s.wrap, { bottom: insets.bottom + TAB_BAR_BOTTOM }]}>
      <Glass tint="rgba(28,27,26,0.8)" intensity={50} style={s.bar}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const label = labels[route.name] ?? route.name;
          const Icon = icons[route.name];
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={route.name === 'sage' ? c.sageTabA11y : label}
              onPress={() => {
                const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !e.defaultPrevented) navigation.navigate(route.name, route.params);
              }}
              style={[s.item, { minWidth }, focused && s.itemOn]}
            >
              {/* opacity on the whole icon (not an rgba colour) so overlapping strokes don't darken */}
              <View style={{ opacity: focused ? 1 : 0.56 }}>{Icon && <Icon c={color.text} />}</View>
              <Text style={[type.tabLabel, { color: focused ? color.text : color.dim }]} numberOfLines={1}>
                {label}{route.name === 'sage' && <Text style={{ color: color.faint, fontWeight: '500' }}> · {c.soon}</Text>}
              </Text>
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row', gap: 4, padding: 6, borderRadius: 999,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 12 }, elevation: 12,
  },
  item: { height: 52, paddingHorizontal: 10, borderRadius: 999, alignItems: 'center', justifyContent: 'center', gap: 2 },
  itemOn: { backgroundColor: 'rgba(255,255,255,0.12)' },
});
