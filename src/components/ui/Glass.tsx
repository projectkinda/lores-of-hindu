import { BlurView } from 'expo-blur';
import { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { color } from '@/theme';

/** Frosted surface: blur + tint + 1px inner edge. Children are laid out by `style`. */
export function Glass({ style, tint = color.glass, intensity = 40, children }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; tint?: string; intensity?: number }>) {
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <BlurView intensity={intensity} tint="dark" experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />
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
