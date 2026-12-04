// Account actions for the Profile screen. Everyone starts as an anonymous guest (ensureSession);
// linking Google keeps the same user id, so a guest's progress carries over.
import type { User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { forgetPushToken, unregisterPushToken } from '@/lib/notifications';
import { persister, queryClient } from '@/lib/queryClient';
import { ensureSession, resetSession, supabase } from '@/lib/supabase';
import { resetLocalState } from '@/store/useAppStore';

WebBrowser.maybeCompleteAuthSession();

/** Where Google sends the user back. Must be in the Supabase Auth redirect allow list. */
const redirectTo = Linking.createURL('auth-callback');

/** Queries that belong to one user; dropped whenever the signed-in user changes. */
const USER_QUERIES = ['profile', 'in-progress', 'history', 'saves'];

/** The current Supabase user, kept in sync with sign-in, linking and sign-out. */
export function useAuthUser(): User | null {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}

export class AuthError extends Error {
  constructor(public code: string, message?: string) { super(message ?? code); }
}

/** Opens the provider page and stores the session it returns. false: the user closed the page. */
async function runOAuth(start: () => Promise<{ data: { url: string | null } | null; error: Error | null }>) {
  const { data, error } = await start();
  if (error) throw error;
  if (!data?.url) throw new AuthError('no_url');
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success') return false;

  // Supabase answers in the query (?code=, ?error=) or the fragment (#access_token=).
  const url = new URL(res.url);
  const params = new URLSearchParams(url.hash.replace(/^#/, ''));
  url.searchParams.forEach((v, k) => params.set(k, v));
  if (params.get('error')) throw new AuthError(params.get('error_code') ?? params.get('error')!, params.get('error_description') ?? undefined);
  const code = params.get('code');
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (code) {
    const { error: e } = await supabase.auth.exchangeCodeForSession(code);
    if (e) throw e;
  } else if (access_token && refresh_token) {
    const { error: e } = await supabase.auth.setSession({ access_token, refresh_token });
    if (e) throw e;
  } else {
    throw new AuthError('no_session');
  }
  return true;
}

/** Guest -> Google account, same user id. Fails with code identity_already_exists if that Google account is taken. */
export function linkGoogle() {
  return runOAuth(() => supabase.auth.linkIdentity({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } }));
}

/** Switch to an existing Google account. The guest user on this phone is left behind. */
export async function signInWithGoogle() {
  const ok = await runOAuth(() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } }));
  if (ok) dropUserData();
  return ok;
}

/** Sign out and start again as a fresh guest. This phone stops getting the old account's notifications. */
export async function signOut() {
  await unregisterPushToken().catch(() => {});
  await supabase.auth.signOut({ scope: 'local' });
  await startOverAsGuest();
}

/**
 * Deletes the account and everything stored for it (Edge Function delete-account, POST with the
 * user's JWT, answers {ok:true}), then wipes this phone: session, persisted query cache, local
 * state. Starts again as a fresh guest. Throws, leaving everything as it was, if the call fails.
 */
export async function deleteAccount() {
  const { data, error } = await supabase.functions.invoke<{ ok?: boolean }>('delete-account', { method: 'POST' });
  if (error) throw error;
  if (!data?.ok) throw new AuthError('delete_failed');
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {}); // the user is gone server-side
  await forgetPushToken().catch(() => {});
  queryClient.clear();
  await persister.removeClient();
  resetLocalState();
  resetSession();
  await ensureSession();
}

async function startOverAsGuest() {
  resetSession();
  dropUserData();
  await ensureSession();
}

function dropUserData() {
  for (const key of USER_QUERIES) queryClient.removeQueries({ queryKey: [key] });
  for (const key of USER_QUERIES) queryClient.invalidateQueries({ queryKey: [key] });
}
