import { create } from 'zustand';
import { Area, Feeling } from '@/data/stories';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ensureHindiFonts } from '@/lib/fonts';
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
    saveLanguage(next);
    // Hindi titles need their fonts; they are normally loaded already (see ensureHindiFonts).
    if (next === 'हि') ensureHindiFonts().then(() => { if (get().language !== next) set({ language: next }); });
    else set({ language: next });
  },
  toggleHomeState: () => set({ isNewUser: !get().isNewUser }),
  setFilters: (area, feeling) => set({ area, feeling }),
}));

/**
 * After account deletion: back to a first-run state. The language stays, since it is this phone's
 * setting and the screen is showing it; the new guest profile is given it below.
 */
export function resetLocalState() {
  useAppStore.setState({ isNewUser: true, area: null, feeling: null });
  saveLanguage(useAppStore.getState().language);
}

const toCode = (l: Language) => (l === 'EN' ? 'en' : 'hi');
const fromCode = (c: string): Language => (c === 'hi' ? 'हि' : 'EN');
const LANG_KEY = 'language';
let languageTouched = false;
let saving: Promise<void> = Promise.resolve();

/** Writes the choice to profiles.language. Writes run in order; a failure keeps the in-app change. */
function saveLanguage(l: Language) {
  AsyncStorage.setItem(LANG_KEY, toCode(l)).catch(() => {});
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
 * On start: take the language saved on this device (one AsyncStorage read, no network), then
 * check profiles.language in the background. A fresh install has no saved value and also a brand
 * new anonymous profile (whose language is the default), so there is nothing to wait for.
 */
export async function loadLanguage(): Promise<void> {
  try {
    const local = await AsyncStorage.getItem(LANG_KEY);
    if (!languageTouched && (local === 'en' || local === 'hi')) useAppStore.setState({ language: fromCode(local) });
  } catch (e) {
    console.warn('Language not read from device', e);
  }
  syncLanguageFromServer();
}

/** Background: adopt profiles.language if it differs (e.g. changed on another device) and the user hasn't switched here. */
async function syncLanguageFromServer() {
  try {
    await ensureSession();
    const { data, error } = await supabase.from('profiles').select('language').maybeSingle();
    if (error) throw error;
    const code = data?.language;
    if (languageTouched || (code !== 'en' && code !== 'hi')) return;
    AsyncStorage.setItem(LANG_KEY, code).catch(() => {});
    if (fromCode(code) !== useAppStore.getState().language) {
      if (code === 'hi') await ensureHindiFonts();
      if (!languageTouched) useAppStore.setState({ language: fromCode(code) });
    }
  } catch (e) {
    console.warn('Language not synced', e);
  }
}
