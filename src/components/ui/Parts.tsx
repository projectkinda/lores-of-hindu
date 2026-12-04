import { CaretRight } from 'phosphor-react-native';
import { ReactNode } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Story } from '@/data/stories';
import { useCopy, useType } from '@/i18n';
import { color, gutter, radius, type } from '@/theme';
import { Art } from './Art';
import { Glass } from './Glass';
import { Library } from './icons';
import { PressableScale } from './PressableScale';

export function FreeTag() {
  const c = useCopy();
  return (
    <Glass blur={false} style={s.tag}><Text style={[type.tag, { color: color.text }]}>{c.free}</Text></Glass>
  );
}

export function SectionHeader({ title, count, icon, onPress }: { title: string; count?: number; icon?: ReactNode; onPress?: () => void }) {
  const t = useType();
  const body = (
    <>
      {icon}
      <Text style={[t.section, { color: color.text }]} accessibilityRole="header">{title}</Text>
      {count != null && <Text style={[type.section, { color: color.faint, fontWeight: '600', marginLeft: 2 }]}>{count}</Text>}
      {onPress && <CaretRight size={18} weight="bold" color={color.faint} style={{ marginTop: 2 }} />}
    </>
  );
  return onPress
    ? <PressableScale scale={0.99} accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={s.sh}>{body}</PressableScale>
    : <View style={s.sh}>{body}</View>;
}

/** Horizontal row: gutter on both ends, 12 gap, snaps to card starts. */
export function HRow<T>({ data, width, render }: { data: T[]; width: number; render: (item: T, i: number) => ReactNode }) {
  const step = width + 12;
  const { width: screen } = useWindowDimensions();
  return (
    <FlatList
      horizontal
      // First render only the cards that fit on screen (+1); the rest follow in later batches.
      initialNumToRender={Math.ceil((screen - gutter) / step) + 1}
      data={data}
      keyExtractor={(_, i) => String(i)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: gutter, gap: 12 }}
      snapToOffsets={data.map((_, i) => i * step)}
      snapToAlignment="start"
      decelerationRate="fast"
      renderItem={({ item, index }) => <>{render(item, index)}</>}
    />
  );
}

/** Landscape card used by the situation rows. */
export function StoryCard({ story, onPress }: { story: Story; onPress: () => void }) {
  const c = useCopy();
  const t = useType();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`${story.title}, ${c.minutesA11y(story.minutes)}`} style={{ width: 272, gap: 12 }}>
      <View>
        <Art story={story} style={{ height: 176, borderRadius: radius.md }} />
        {story.free && <FreeTag />}
      </View>
      <View>
        <Text style={[t.cardTitle, { color: color.text }]} numberOfLines={2}>{story.title}</Text>
        <View style={s.metaRow}>
          <Text style={[type.meta, { color: color.dim }]}>{c.min(story.minutes)}{story.gita ? ' ·' : ''}</Text>
          {story.gita && <>
            <View style={{ opacity: 0.56 }}><Library width={18} height={18} color={color.text} /></View>
            <Text style={[type.meta, { color: color.dim }]}>{c.gita(story.gita)}</Text>
          </>}
        </View>
      </View>
    </PressableScale>
  );
}

/** Portrait poster used by the season rows. */
export function Poster({ story, onPress }: { story: Story; onPress: () => void }) {
  const c = useCopy();
  const t = useType();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`${story.title}, ${c.episode(story.episode)}, ${c.minutesA11y(story.minutes)}`} style={{ width: 156, height: 228, borderRadius: radius.md, overflow: 'hidden' }}>
      <Art story={story} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'transparent' }]} pointerEvents="none">
        <ScrimBottom />
      </View>
      {story.free && <FreeTag />}
      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>
        <Text style={[type.tag, { color: 'rgba(245,242,237,0.66)', letterSpacing: 0.2 }]}>{c.ep(story.episode)} · {c.min(story.minutes)}</Text>
        <Text style={[t.posterTitle, { color: color.text, marginTop: 2 }]} numberOfLines={3}>{story.title}</Text>
      </View>
    </PressableScale>
  );
}

import { LinearGradient } from 'expo-linear-gradient';
export function ScrimBottom({ from = 0.45, to = 0.78 }: { from?: number; to?: number }) {
  return <LinearGradient colors={['rgba(0,0,0,0)', `rgba(0,0,0,${to})`]} locations={[from, 1]} style={StyleSheet.absoluteFill} />;
}

const s = StyleSheet.create({
  sh: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: gutter, marginBottom: 14, minHeight: 44 },
  tag: { position: 'absolute', left: 10, top: 10, height: 26, paddingHorizontal: 10, borderRadius: 999, justifyContent: 'center', zIndex: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
});
