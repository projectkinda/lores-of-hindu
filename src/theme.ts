import { Platform, TextStyle } from 'react-native';

// Legacy tokens: still used by the Reels tab. Do not remove.
export const colors = {
  bg: '#0e0d0c', card: '#201e1b', edge: '#34302b',
  text: '#efe9e0', muted: '#a29b90', faint: '#6f6a62',
  accent: '#d99a3d', accentInk: '#1a1308',
} as const;

export const fonts = {
  serif: 'Newsreader_500Medium', sans: 'Manrope_400Regular',
  sansMedium: 'Manrope_600SemiBold', sansBold: 'Manrope_700Bold',
} as const;

// Design tokens for Home / Browse / tab bar / mini player (frontend kit v22).
export const color = {
  bg: '#0b0b0a',
  s1: '#1a1918',
  s2: '#262523',
  hair: 'rgba(255,255,255,0.08)',
  glass: 'rgba(40,38,36,0.55)',
  glassEdge: 'rgba(255,255,255,0.12)',
  text: '#f5f2ed',
  dim: 'rgba(245,242,237,0.56)',
  faint: 'rgba(245,242,237,0.36)',
  accent: '#e0a148', // ONLY: streak diya + mini-player progress
  danger: '#ff7a6e', // ONLY: destructive actions (delete account)
  ink: '#111111',
} as const;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40 } as const;
export const gutter = 20;
export const radius = { sm: 12, md: 20, lg: 28, pill: 999 } as const;

type Weight = '400' | '500' | '600' | '700';
const manrope: Record<Weight, string> = {
  '400': 'Manrope_400Regular', '500': 'Manrope_500Medium',
  '600': 'Manrope_600SemiBold', '700': 'Manrope_700Bold',
};
// iOS: system font (SF) with fontWeight. Android: Manrope, one family per weight.
export const font = (weight: Weight): TextStyle =>
  Platform.OS === 'android' ? { fontFamily: manrope[weight] } : { fontWeight: weight };

export const type = {
  heroTitle: { fontFamily: 'Newsreader_400Regular', fontSize: 36, lineHeight: 39, letterSpacing: -0.7 } as TextStyle,
  largeTitle: { ...font('700'), fontSize: 34, letterSpacing: -1 } as TextStyle,
  section: { ...font('700'), fontSize: 22, letterSpacing: -0.4 } as TextStyle,
  cardTitle: { ...font('600'), fontSize: 17, letterSpacing: -0.2, lineHeight: 22 } as TextStyle,
  body: { ...font('400'), fontSize: 16, lineHeight: 23 } as TextStyle,
  meta: { ...font('500'), fontSize: 14 } as TextStyle,
  kicker: { ...font('600'), fontSize: 13 } as TextStyle,
  tag: { ...font('600'), fontSize: 12 } as TextStyle,
  tabLabel: { ...font('600'), fontSize: 11 } as TextStyle,
  posterTitle: { ...font('600'), fontSize: 16, lineHeight: 20, letterSpacing: -0.1 } as TextStyle,
  reelTitle: { ...font('700'), fontSize: 24, lineHeight: 29, letterSpacing: -0.4 } as TextStyle,
};
export type TypeScale = typeof type;

// Hindi titles. Newsreader and Manrope have no Devanagari, so titles name a Devanagari face
// explicitly, and get ~1.3x line height so matras above and below the line aren't clipped.
// Same sizes as English; letter spacing is 0 so conjuncts stay joined.
//
// Layout rule for these titles: never let a centring parent shrink-wrap one. On Android a
// shrink-wrapped single line is sized by BoringLayout, which measures these Devanagari faces
// narrower than they draw, so the text wraps inside a one-line box and loses its last word.
// To centre a title, give it the full width and centre the text:
//   style={[t.section, { textAlign: 'center', alignSelf: 'stretch' }]}
// Titles that already fill their container (rows, cards, posters) are fine as they are.
const deva = (family: string, fontSize: number): TextStyle =>
  ({ fontFamily: family, fontWeight: 'normal', fontSize, lineHeight: Math.round(fontSize * 1.3), letterSpacing: 0 });
export const typeHi: TypeScale = {
  ...type,
  heroTitle: deva('NotoSerifDevanagari_700Bold', 36),
  largeTitle: deva('NotoSansDevanagari_700Bold', 34),
  section: deva('NotoSansDevanagari_700Bold', 22),
  cardTitle: deva('NotoSansDevanagari_600SemiBold', 17),
  posterTitle: deva('NotoSansDevanagari_600SemiBold', 16),
  reelTitle: deva('NotoSansDevanagari_700Bold', 24),
};
