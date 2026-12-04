// Shared types. Content now comes from Supabase (see src/lib/api).
export type Area = 'work' | 'love' | 'family' | 'money' | 'health';
export type Feeling = 'stuck' | 'anxious' | 'unfair' | 'grief' | 'ego' | 'temptation' | 'anger' | 'greed';
export type Story = {
  id: string; slug: string; title: string; hook?: string; minutes: number;
  season: string;        // season slug, e.g. "s1-adi"
  seasonTitle: string;   // "The Beginning"
  seasonNumber: number;
  episode: number;
  part: number;          // alias of episode, kept for older components
  gita?: string;         // "2.7" = chapter 2, verse 7; most episodes have none yet
  free: boolean; hasChoice: boolean; areas: Area[]; feelings: Feeling[];
  artUrl?: string;       // null until art is uploaded: a tonal placeholder scene is drawn
};
