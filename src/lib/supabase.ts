import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import { mark } from './perf';
import type { Database } from '../../types/supabase';

// Both values are public by design (publishable key + RLS). NEVER put the service role key here.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://tczxcmkyzqooiwuuxvrv.supabase.co';
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? 'sb_publishable_PfyZEfQnB1EgWU1jW3nevQ_EcTdONYI';

export const supabase = createClient<Database>(url, key, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// Refresh tokens only while the app is in the foreground.
AppState.addEventListener('change', state => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});

let pending: Promise<void> | null = null;
/** Resolves once there is a session; signs in anonymously on first launch. Safe to call from anywhere. */
export function ensureSession(): Promise<void> {
  pending ??= (async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) { mark('session ready'); return; }
    const { error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    mark('session ready (new anon user)');
  })().catch(e => { pending = null; throw e; });
  return pending;
}

/** Forget the cached result so the next ensureSession() checks again (after sign-out or account deletion). */
export function resetSession() {
  pending = null;
}
