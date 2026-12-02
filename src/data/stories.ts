// Local seed data. Shape matches the agreed backend contract (`stories_feed`, camelCased).
export type Area = 'work' | 'love' | 'family' | 'money' | 'health';
export type Feeling = 'stuck' | 'anxious' | 'unfair' | 'grief' | 'ego' | 'temptation' | 'anger' | 'greed';
export type Season = 'intro' | 'karna' | 'arjuna';
export type Story = {
  id: string; title: string; minutes: number;
  season: Season; part?: number;
  gita: string; // "2.7" = chapter 2, verse 7
  free: boolean; areas: Area[]; feelings: Feeling[];
  artUrl?: string; // until real art exists, a tonal placeholder scene is drawn
};

type Seed = Omit<Story, 'id' | 'part'>;
const seed: Seed[] = [
  { title: 'The Day Arjuna Put Down His Bow', minutes: 6, season: 'intro', gita: '2.7', free: true, areas: ['family', 'work'], feelings: ['stuck'] },
  { title: 'A Crown from a Friend', minutes: 9, season: 'karna', gita: '3.35', free: true, areas: ['work'], feelings: ['unfair', 'ego'] },
  { title: 'The Curse of Parashurama', minutes: 7, season: 'karna', gita: '17.15', free: false, areas: ['work'], feelings: ['anxious'] },
  { title: 'The Hall of Silence', minutes: 8, season: 'karna', gita: '2.62', free: false, areas: ['family'], feelings: ['unfair', 'anger'] },
  { title: 'The Gift of the Armor', minutes: 5, season: 'karna', gita: '17.20', free: false, areas: ['money'], feelings: ['stuck'] },
  { title: "Kunti's Secret", minutes: 10, season: 'karna', gita: '18.63', free: false, areas: ['family'], feelings: ['stuck', 'grief'] },
  { title: 'The Stuck Wheel', minutes: 6, season: 'karna', gita: '2.27', free: false, areas: ['work'], feelings: ['unfair', 'grief'] },
  { title: "The Bird's Eye", minutes: 5, season: 'arjuna', gita: '2.41', free: true, areas: ['work'], feelings: ['anxious'] },
  { title: "The Hunter's Arrow", minutes: 7, season: 'arjuna', gita: '13.8', free: false, areas: ['work'], feelings: ['ego'] },
  { title: "Urvashi's Curse", minutes: 6, season: 'arjuna', gita: '2.60', free: false, areas: ['love'], feelings: ['temptation'] },
  { title: 'A Year in Disguise', minutes: 8, season: 'arjuna', gita: '12.18', free: false, areas: ['work'], feelings: ['anxious'] },
  { title: 'The Boy in the Wheel Formation', minutes: 9, season: 'arjuna', gita: '2.22', free: true, areas: ['family'], feelings: ['grief'] },
  { title: 'The Vow at Sunset', minutes: 7, season: 'arjuna', gita: '18.66', free: false, areas: ['work'], feelings: ['anxious'] },
  { title: 'The Last Weapon', minutes: 6, season: 'arjuna', gita: '16.1', free: false, areas: ['family'], feelings: ['anger'] },
];

const seasonCount: Record<string, number> = {};
export const stories: Story[] = seed.map((s, i) => {
  const part = s.season === 'intro' ? undefined : (seasonCount[s.season] = (seasonCount[s.season] ?? 0) + 1);
  return { ...s, id: String(i + 1), part };
});

// Mock "story in progress" shown by the mini player for a returning user.
export const inProgress = { storyId: '8', secondsLeft: 220, fraction: 0.62 };
