import { PropsWithChildren } from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Press feedback: scale to 0.97 (transform only). Skipped when Reduce Motion is on. */
export function PressableScale({ scale = 0.97, style, children, ...rest }: PropsWithChildren<PressableProps & { scale?: number; style?: StyleProp<ViewStyle> }>) {
  const reduce = useReducedMotion();
  const v = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: v.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={e => { if (!reduce) v.value = withTiming(scale, { duration: 120 }); rest.onPressIn?.(e); }}
      onPressOut={e => { if (!reduce) v.value = withTiming(1, { duration: 180 }); rest.onPressOut?.(e); }}
      style={[style, anim]}
    >
      {children}
    </AnimatedPressable>
  );
}
