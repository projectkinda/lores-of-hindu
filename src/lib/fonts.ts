import { NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari';
import { NotoSerifDevanagari_700Bold } from '@expo-google-fonts/noto-serif-devanagari';
import * as Font from 'expo-font';

// The Devanagari faces (~660 KB) are only needed for Hindi. Start-up loads them only when the
// saved language is Hindi; otherwise they load after Home's first paint, before anyone can switch.
let hindi: Promise<void> | null = null;
export function ensureHindiFonts(): Promise<void> {
  hindi ??= Font.loadAsync({ NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold, NotoSerifDevanagari_700Bold })
    .catch(e => { hindi = null; console.warn('Hindi fonts not loaded', e); });
  return hindi;
}
