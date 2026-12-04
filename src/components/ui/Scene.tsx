import { memo, useId, useMemo } from 'react';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

// Generated placeholder scenery (layered ridges + sun) standing in for real story art.
const PAL = [
  { sky: ['#1d1424', '#6b3a3a', '#d8874a'], sun: '#f6c27e', r: ['#4a2a2e', '#2c1a1f', '#150d10'] }, // dusk
  { sky: ['#120c0a', '#4a1d12', '#b4512a'], sun: '#ff9a4d', r: ['#3a1a12', '#22100c', '#0f0806'] }, // ember
  { sky: ['#2a3446', '#7a7f8a', '#e3bf93'], sun: '#fff1db', r: ['#4d4a4c', '#2f2d31', '#18171a'] }, // dawn
  { sky: ['#070a14', '#16203a', '#3b4a6b'], sun: '#e6ebf3', r: ['#1c2438', '#111727', '#080b14'] }, // night
  { sky: ['#2b2723', '#615a51', '#a89a86'], sun: '#efe4d2', r: ['#4a443d', '#302c27', '#1a1815'] }, // mist
  { sky: ['#0e1a16', '#2f4a3c', '#94a27a'], sun: '#f3e6b8', r: ['#26382e', '#18241e', '#0c120f'] }, // forest
];
const MOTIFS = ['bow', 'wheel', 'flag', ''] as const;

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function ridge(r: () => number, base: number, amp: number, n: number) {
  let d = `M0 ${base}`;
  const step = 400 / n;
  for (let i = 1; i <= n; i++) {
    const x = i * step, y = base - r() * amp + amp / 2;
    d += ` Q${x - step / 2} ${y - r() * amp * 0.6} ${x} ${y}`;
  }
  return `${d} L400 400 L0 400 Z`;
}

// Memoized: the SVG depends only on (index, motif), so parent re-renders (rows, language, query
// updates) never redraw it.
export const Scene = memo(function Scene({ index, motif }: { index: number; motif?: (typeof MOTIFS)[number] }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = motif ?? MOTIFS[index % 4];
  const scene = useMemo(() => {
    const p = PAL[index % PAL.length], r = rng(index * 97 + 13);
    const sx = 90 + r() * 220, sy = 120 + r() * 70, sunR = 22 + r() * 14;
    return { p, sx, sy, sunR, ridges: [ridge(r, 250, 60, 4), ridge(r, 300, 50, 5), ridge(r, 350, 30, 6)] };
  }, [index]);
  const { p, sx, sy, sunR, ridges } = scene;
  const dark = p.r[2];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={`s${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={p.sky[0]} /><Stop offset="0.62" stopColor={p.sky[1]} /><Stop offset="1" stopColor={p.sky[2]} />
        </LinearGradient>
        <RadialGradient id={`h${uid}`}>
          <Stop offset="0" stopColor={p.sun} stopOpacity="0.55" /><Stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="400" height="400" fill={`url(#s${uid})`} />
      <Circle cx={sx} cy={sy} r={120} fill={`url(#h${uid})`} />
      <Circle cx={sx} cy={sy} r={sunR} fill={p.sun} />
      <Path d={ridges[0]} fill={p.r[0]} />
      {m === 'wheel' && (
        <G transform={`translate(${sx + 40} ${sy + 90})`} stroke={dark} strokeWidth={5} fill="none" opacity={0.95}>
          <Circle r={46} /><Circle r={8} fill={dark} />
          {[0, 30, 60, 90, 120, 150].map(a => (
            <Line key={a} x1={0} y1={0} x2={46 * Math.cos((a * Math.PI) / 180)} y2={46 * Math.sin((a * Math.PI) / 180)} />
          ))}
        </G>
      )}
      {m === 'bow' && (
        <G transform={`translate(${sx - 70} 150)`} fill="none" stroke={dark} strokeWidth={5} strokeLinecap="round">
          <Path d="M0 0 Q70 90 0 180" /><Path d="M0 0 L0 180" strokeWidth={1.5} />
        </G>
      )}
      {m === 'flag' && (
        <G transform={`translate(${sx + 60} 170)`} fill={dark}>
          <Rect x={0} y={0} width={4} height={150} /><Path d="M4 2 Q30 -4 52 10 Q30 22 4 18z" />
        </G>
      )}
      <Path d={ridges[1]} fill={p.r[1]} />
      <Path d={ridges[2]} fill={p.r[2]} />
    </Svg>
  );
});
