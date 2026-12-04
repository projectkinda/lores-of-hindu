import { create } from 'zustand';
import { Area, Feeling } from '@/data/stories';
import { ensureSession, supabase } from '@/lib/supabase';

export type Language = 'EN' | 'हि';
interface AppState {
  language: Language;
  isNewUser: boolean; // true: hero = Episode 0 "Start here", no mini player
  area: Area | null;
  feeling: Feeling | null;
  cycleLanguage(): void; // also saved to profiles.language
  toggleHomeState(): void; // dev toggle
  setFilters(area: Area | null, feeling: Feeling | null): void;
}
export const useAppStore = create<AppState>((set, get) => ({
  language: 'EN', isNewUser: true, area: null, feeling: null,
  cycleLanguage: () => {
    const next: Language = get().language === 'EN' ? 'हि' : 'EN';
    languageTouched = true;
    set({ language: next });
    saveLanguage(next);
  },
  toggleHomeState: () => set({ isNewUser: !get().isNewUser }),
  setFilters: (area, feeling) => set({ area, feeling }),
}));

const toCode = (l: Language) => (l === 'EN' ? 'en' : 'hi');
let languageTouched = false;
let saving: Promise<void> = Promise.resolve();

/** Writes the choice to profiles.language. Writes run in order; a failure keeps the in-app change. */
function saveLanguage(l: Language) {
  saving = saving.then(async () => {
    try {
      await ensureSession();
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id;
      if (!uid) return;
      const { error } = await supabase.from('profiles').update({ language: toCode(l) }).eq('id', uid);
      if (error) throw error;
    } catch (e) {
      console.warn('Language not saved', e);
    }
  });
}

/**
 * On start: read profiles.language into the store. Resolves within timeoutMs either way, so
 * the app can hold its first render on it. A slower answer is dropped (no EN -> हि flash),
 * as is one that arrives after the user already switched.
 */
export function loadLanguage(timeoutMs = 3000): Promise<void> {
  let timedOut = false;
  const read = (async () => {
    try {
      await ensureSession();
      const { data, error } = await supabase.from('profiles').select('language').maybeSingle();
      if (error) throw error;
      if (!timedOut && !languageTouched && data?.language) {
        useAppStore.setState({ language: data.language === 'hi' ? 'हि' : 'EN' });
      }
    } catch (e) {
      console.warn('Language not loaded', e);
    }
  })();
  const timeout = new Promise<void>(resolve => setTimeout(() => { timedOut = true; resolve(); }, timeoutMs));
  return Promise.race([read, timeout]);
}
