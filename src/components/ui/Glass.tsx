import { BlurView } from 'expo-blur';
import { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { color } from '@/theme';

/**
 * Frosted surface: blur + tint + 1px inner edge. Children are laid out by `style`.
 * `blur={false}` keeps the tint and edge but drops the native blur. Use it where the glass only
 * ever sits on a smooth gradient that moves with it (hero buttons, Free tags): blurring that
 * gives the same pixels, and on Android every BlurView redraws the whole window each frame.
 */
export function Glass({ style, tint = color.glass, intensity = 40, blur = true, children }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; tint?: string; intensity?: number; blur?: boolean }>) {
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      {blur && <BlurView intensity={intensity} tint="dark" experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />}
      {/* Without the native blur, still lay down the dark overlay expo-blur adds for tint="dark" (Android: rgb 25 at 69% of intensity). */}
      {!blur && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(25,25,25,${Math.floor(2.55 * intensity * 0.69) / 255})` }]} />}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
      {children}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 999, borderWidth: 1, borderColor: color.glassEdge }, flatten(style)]} />
    </View>
  );
}
const flatten = (s: StyleProp<ViewStyle>) => {
  const f = StyleSheet.flatten(s) ?? {};
  return { borderRadius: f.borderRadius ?? 999 };
};
