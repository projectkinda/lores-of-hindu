import { router } from 'expo-router';
import {
  Anchor, Briefcase, CaretLeft, Coins, Crown, Drop, Fire, HandGrabbing, Heart, Heartbeat,
  Icon, Scales, Sparkle, Spiral, UsersThree,
} from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorCard } from '@/components/ErrorCard';
import { Art } from '@/components/ui/Art';
import { PressableScale } from '@/components/ui/PressableScale';
import { Area, Feeling } from '@/data/stories';
import { useRequestStory, useStories } from '@/lib/api';
import { areaKeys, feelingKeys, useCopy, useType } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';
import { color, font, gutter, type } from '@/theme';

const icons: Record<Area | Feeling, Icon> = {
  work: Briefcase, love: Heart, family: UsersThree, money: Coins, health: Heartbeat,
  stuck: Anchor, anxious: Spiral, unfair: Scales, grief: Drop, ego: Crown,
  temptation: Sparkle, anger: Fire, greed: HandGrabbing,
};

export default function Browse() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();
  const { area, feeling, setFilters } = useAppStore();
  const { data: stories = [], isError, refetch } = useStories();
  const request = useRequestStory();
  const [noted, setNoted] = useState<Set<string>>(new Set());

  const label = [area && c.areas[area], feeling && c.feelings[feeling]].filter(Boolean).join(' + ');
  // "Noted" is remembered per filter, not per language.
  const filterKey = `${area ?? ''}+${feeling ?? ''}`;
  const any = !!(area || feeling);
  const out = stories.filter(x => (!area || x.areas.includes(area)) && (!feeling || x.feelings.includes(feeling)));
  const has = (g: 'areas' | 'feelings', key: string) => stories.some(x => (x[g] as string[]).includes(key));
  const done = noted.has(filterKey);

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 120, paddingHorizontal: gutter }} showsVerticalScrollIndicator={false}>
        <Pressable accessibilityRole="button" accessibilityLabel={c.back} onPress={() => router.back()} style={s.back}>
          <CaretLeft size={20} weight="bold" color={color.text} />
        </Pressable>
        <Text style={[t.largeTitle, { color: color.text, marginTop: 16, marginBottom: 24 }]} accessibilityRole="header">{c.browse}</Text>

        <Group title={c.itsAbout}>
          {areaKeys.map(k => <Chip key={k} icon={icons[k]} label={c.areas[k]} soonLabel={c.soon} selected={area === k} soon={!has('areas', k)} onPress={() => setFilters(area === k ? null : k, feeling)} />)}
        </Group>
        <Group title={c.feelsLike}>
          {feelingKeys.map(k => <Chip key={k} icon={icons[k]} label={c.feelings[k]} soonLabel={c.soon} selected={feeling === k} soon={!has('feelings', k)} onPress={() => setFilters(area, feeling === k ? null : k)} />)}
        </Group>

        <View style={s.rh}>
          <Text style={[font('700'), { fontSize: 20, letterSpacing: -0.4, color: color.text }]}>
            {!any ? c.allStories : out.length ? c.stories(out.length) : c.nothingYet}
          </Text>
          {any && <Pressable accessibilityRole="button" onPress={() => setFilters(null, null)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={[font('600'), { fontSize: 15, color: color.dim }]}>{c.clear}</Text></Pressable>}
        </View>

        {isError ? <ErrorCard retry={refetch} /> : out.length > 0 ? out.map((x, i) => (
          <PressableScale key={x.id} onPress={() => router.push(`/story/${x.id}`)} accessibilityRole="button" accessibilityLabel={`${x.title}, ${c.minutesA11y(x.minutes)}`} style={s.li}>
            <Art story={x} style={{ width: 64, height: 64, borderRadius: 14 }} />
            <View style={[s.tx, i === out.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={[t.cardTitle, { color: color.text }]} numberOfLines={2}>{x.title}</Text>
              <Text style={[type.meta, { color: color.dim, marginTop: 3 }]} numberOfLines={1}>
                {c.min(x.minutes)}{x.free ? ` · ${c.free}` : ''} · {x.feelings.map(f => c.feelings[f]).join(', ')}
              </Text>
            </View>
          </PressableScale>
        )) : !isError && (
          <View style={s.empty}>
            {/* Full width, centred text: a shrink-wrapped Hindi title clips on Android (see typeHi in theme.ts). */}
            <Text style={[t.section, { color: color.text, textAlign: 'center', alignSelf: 'stretch' }]}>{c.stillWriting}</Text>
            <Text style={[font('400'), { fontSize: 15, lineHeight: 22, color: color.dim, textAlign: 'center', maxWidth: 280 }]}>
              {c.demandBody(label)}
            </Text>
            <PressableScale
              accessibilityRole="button" disabled={done || request.isPending}
              onPress={() => request.mutate({ area, feeling }, { onSuccess: () => setNoted(new Set(noted).add(filterKey)) })}
              style={[s.pill, { marginTop: 12 }]}
            >
              <Text style={[font('600'), { fontSize: 15, color: done ? color.dim : color.text }]}>{done ? c.demandNoted : c.wantThis}</Text>
            </PressableScale>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 24 }}>
      <Text style={[font('600'), { fontSize: 15, color: color.dim, marginBottom: 12 }]}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}

function Chip({ icon: Glyph, label, soonLabel, selected, soon, onPress }: { icon: Icon; label: string; soonLabel: string; selected: boolean; soon: boolean; onPress: () => void }) {
  const bg = selected ? (soon ? color.s2 : color.text) : color.s1;
  const fg = selected ? (soon ? color.text : color.ink) : soon ? color.faint : color.text;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[s.chip, { backgroundColor: bg }]}>
      <Glyph size={18} weight={selected ? 'fill' : 'regular'} color={fg} style={{ marginRight: 2 }} />
      <Text style={[font('600'), { fontSize: 15, color: fg }]}>{label}</Text>
      {soon && <Text style={[font('500'), { fontSize: 12, color: selected ? color.dim : color.faint }]}>{soonLabel}</Text>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.s1, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  chip: { height: 44, paddingLeft: 16, paddingRight: 18, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 6 },
  rh: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 4 },
  li: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  tx: { flex: 1, minWidth: 0, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.hair },
  empty: { paddingVertical: 40, paddingHorizontal: 16, alignItems: 'center', gap: 8 },
  pill: { height: 44, paddingHorizontal: 20, borderRadius: 999, backgroundColor: color.s2, justifyContent: 'center' },
});
