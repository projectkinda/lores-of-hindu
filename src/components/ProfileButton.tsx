import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { Glass } from '@/components/ui/Glass';
import { Profile } from '@/components/ui/icons';
import { useCopy } from '@/i18n';
import { color } from '@/theme';

/**
 * Round glass button that opens Profile. Sits at the top of Home, Library and Sage.
 * `blur={false}`: on Home it floats over a gradient, elsewhere over the flat page colour,
 * so a native blur would add nothing but a full-window redraw on Android.
 */
export function ProfileButton() {
  const c = useCopy();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={c.profile} onPress={() => router.push('/profile')} hitSlop={4}>
      <Glass blur={false} style={{ width: 40, height: 40, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}>
        <Profile width={22} height={22} color={color.text} />
      </Glass>
    </Pressable>
  );
}
