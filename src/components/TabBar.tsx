import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { ReactElement, useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { User } from 'phosphor-react-native';
import { Glass } from '@/components/ui/Glass';
import { Grantham, Reels, Sage, Temple } from '@/components/ui/icons';
import { useCopy } from '@/i18n';
import { color, type } from '@/theme';

export const TAB_BAR_HEIGHT = 64; // 52 item + 2 * 6 padding
export const TAB_BAR_BOTTOM = 28;

const ITEM_HEIGHT = 52;
const DIM = 0.56; // inactive icon + label (same as color.dim)
const SOON_DIMMED = `rgba(245,242,237,${0.36 / DIM})`; // color.faint under a DIM-opacity label
// Critically damped (dampingRatio 1): glides in ~220 ms with no overshoot wobble.
const GLIDE = { duration: 220, dampingRatio: 1, reduceMotion: ReduceMotion.Never } as const;
const FADE = { duration: 220, reduceMotion: ReduceMotion.Never } as const;
const POP = { duration: 110, reduceMotion: ReduceMotion.Never } as const;

const icons: Record<string, (p: { c: string }) => ReactElement> = {
  index: ({ c }) => <Temple width={28} height={28} color={c} />,
  reels: ({ c }) => <Reels width={28} height={28} color={c} />,
  library: ({ c }) => <Grantham width={28} height={28} color={c} />,
  sage: ({ c }) => <Sage width={28} height={28} color={c} />,
  profile: ({ c }) => <User size={28} weight="fill" color={c} />,
};

type Slot = { x: number; w: number };

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const labels: Record<string, string> = { index: c.tabHome, reels: c.tabReels, library: c.tabLibrary, sage: c.tabSage, profile: c.tabProfile };
  const { width } = useWindowDimensions();
  // Five tabs: items size to their labels above this minimum, so the bar still fits a ~384dp
  // phone with the device font at 130% (the Sage label is the widest).
  const minWidth = width < 360 ? 54 : width < 400 ? 60 : 68;
  // Reduced motion: every change below is applied instantly instead of animated.
  const still = useReducedMotion();

  // Item frames inside the bar, measured once laid out. The pill is a single view that only
  // translates (and scales if items differ in width); it never animates layout.
  // Measurements stay in refs: a shared value written from JS is not readable back on JS in the same tick.
  const slots = useRef<Slot[]>([]);
  const pillX = useSharedValue(0);
  const pillScale = useSharedValue(1);
  const [pillBase, setPillBase] = useState(0); // static width the pill is drawn at (first item's width)
  const base = useRef(0);
  const [measured, setMeasured] = useState(false);

  const placePill = (index: number, animate: boolean) => {
    const slot = slots.current[index];
    if (!slot || !base.current) return;
    const x = slot.x, k = slot.w / base.current;
    if (animate && !still) { pillX.value = withSpring(x, GLIDE); pillScale.value = withSpring(k, GLIDE); }
    else { pillX.value = x; pillScale.value = k; }
  };

  const onItemLayout = (i: number) => (e: LayoutChangeEvent) => {
    const { x, width: w } = e.nativeEvent.layout;
    slots.current[i] = { x, w };
    if (i === 0) { base.current = w; setPillBase(w); }
    if (slots.current.filter(Boolean).length === state.routes.length && base.current) {
      placePill(state.index, false); // first placement and any re-layout: no animation
      if (!measured) setMeasured(true);
    }
  };

  useEffect(() => { placePill(state.index, true); }, [state.index]); // eslint-disable-line react-hooks/exhaustive-deps

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }, { scaleX: pillScale.value }],
  }));

  return (
    <View pointerEvents="box-none" style={[s.wrap, { bottom: insets.bottom + TAB_BAR_BOTTOM }]}>
      <Glass tint="rgba(28,27,26,0.8)" intensity={50} style={s.bar}>
        <Animated.View pointerEvents="none" style={[s.pill, { width: pillBase, opacity: measured ? 1 : 0 }, pillStyle]} />
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const label = labels[route.name] ?? route.name;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={route.name === 'sage' ? c.sageTabA11y : label}
              onLayout={onItemLayout(i)}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !e.defaultPrevented) navigation.navigate(route.name, route.params);
              }}
              // Until the pill is measured (first frame), the focused item draws its own background.
              style={[s.item, { minWidth }, focused && !measured && s.itemOn]}
            >
              <TabContent
                focused={focused}
                still={still}
                Icon={icons[route.name]}
                label={label}
                soon={route.name === 'sage' ? c.soon : undefined}
              />
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

function TabContent({ focused, still, Icon, label, soon }: {
  focused: boolean; still: boolean;
  Icon?: (p: { c: string }) => ReactElement; label: string; soon?: string;
}) {
  const on = useSharedValue(focused ? 1 : DIM);
  const scale = useSharedValue(1);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; } // mount: rest state, no animation
    if (still) { on.value = focused ? 1 : DIM; scale.value = 1; return; }
    on.value = withTiming(focused ? 1 : DIM, FADE);
    if (focused) scale.value = withSequence(withTiming(1.08, POP), withTiming(1, POP));
  }, [focused, still]); // eslint-disable-line react-hooks/exhaustive-deps

  // opacity on the whole icon (not an rgba colour) so overlapping strokes don't darken
  const iconStyle = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ scale: scale.value }] }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: on.value }));

  return (
    <>
      <Animated.View style={iconStyle}>{Icon && <Icon c={color.text} />}</Animated.View>
      <Animated.Text style={[type.tabLabel, { color: color.text }, labelStyle]} numberOfLines={1}>
        {label}
        {/* The label fades as a whole, so pre-divide the faint alpha (0.36) by the dim opacity to keep it at 0.36 at rest. */}
        {soon && <Text style={{ color: focused ? color.faint : SOON_DIMMED, fontWeight: '500' }}> · {soon}</Text>}
      </Animated.Text>
    </>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row', gap: 4, padding: 6, borderRadius: 999,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 12 }, elevation: 12,
  },
  item: { height: ITEM_HEIGHT, paddingHorizontal: 10, borderRadius: 999, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pill: { position: 'absolute', left: 0, top: 6, height: ITEM_HEIGHT, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)', transformOrigin: 'left' },
  itemOn: { backgroundColor: 'rgba(255,255,255,0.12)' },
});
