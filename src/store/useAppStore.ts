import { create } from 'zustand';
import { Area, Feeling } from '@/data/stories';

export type Language = 'EN' | 'हि';
interface AppState {
  language: Language;
  isNewUser: boolean; // true: hero = Episode 0 "Start here", no mini player
  area: Area | null;
  feeling: Feeling | null;
  cycleLanguage(): void;
  toggleHomeState(): void; // dev toggle
  setFilters(area: Area | null, feeling: Feeling | null): void;
}
export const useAppStore = create<AppState>((set, get) => ({
  language: 'EN', isNewUser: true, area: null, feeling: null,
  cycleLanguage: () => set({ language: get().language === 'EN' ? 'हि' : 'EN' }),
  toggleHomeState: () => set({ isNewUser: !get().isNewUser }),
  setFilters: (area, feeling) => set({ area, feeling }),
}));
