// All data reads/writes go through these hooks; screens never touch supabase directly.
import { useMutation, useQuery } from '@tanstack/react-query';
import { Area, Feeling, Story } from '@/data/stories';
import { AUDIO_STALE, FEED_STALE, queryClient } from '@/lib/queryClient';
import { mark } from '@/lib/perf';
import { ensureSession, supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import type { Database } from '../../../types/supabase';

type FeedRow = Database['public']['Functions']['stories_feed_for']['Returns'][number];
export type Clip = Database['public']['Enums']['clip'];

/** Current language code for RPCs ('en' | 'hi'). Part of every content query key. */
export function useLang(): 'en' | 'hi' {
  return useAppStore(s => (s.language === 'EN' ? 'en' : 'hi'));
}

async function rpc<T>(fn: keyof Database['public']['Functions'], args: Record<string, unknown> = {}): Promise<T> {
  await ensureSession();
  const { data, error } = await supabase.rpc(fn as never, args as never);
  if (error) throw error;
  return data as T;
}

const toStory = (r: FeedRow): Story => ({
  id: r.id, slug: r.slug, title: r.title, hook: r.hook ?? undefined, minutes: r.minutes,
  season: r.season, seasonTitle: r.season_title, seasonNumber: r.season_number,
  episode: r.episode, part: r.episode, gita: r.gita ?? undefined, free: r.free, hasChoice: r.has_choice,
  areas: r.areas as Area[], feelings: r.feelings as Feeling[], artUrl: r.art_url ?? undefined,
});

export function useStories() {
  const lang = useLang();
  return useQuery({
    queryKey: ['stories', lang],
    queryFn: async () => { const rows = await rpc<FeedRow[]>('stories_feed_for', { p_lang: lang }); mark('stories fetched'); return rows.map(toStory); },
    staleTime: FEED_STALE,
  });
}

/** One story from the feed (cheap, no extra request). For the full player payload use useEpisode. */
export function useStory(id?: string) {
  const lang = useLang();
  return useQuery({
    queryKey: ['stories', lang],
    queryFn: async () => (await rpc<FeedRow[]>('stories_feed_for', { p_lang: lang })).map(toStory),
    select: all => all.find(s => s.id === id) ?? null,
    enabled: !!id,
  });
}

export type EpisodeDetail = {
  id: string; title: string; has_choice: boolean; choice_prompt: string | null;
  choices: { position: number; label: string; detail: string | null; short_answer: string | null }[];
  closing_line: string | null; reflection_question: string | null; clips: Clip[];
  gita: null | { ref: string; devanagari: string; transliteration: string; meaning: string; reflection_question: string | null; has_chant: boolean };
  source_ref: string | null;
};
export function useEpisode(id?: string) {
  const lang = useLang();
  return useQuery({
    queryKey: ['episode', id, lang],
    queryFn: () => rpc<EpisodeDetail | null>('episode_detail', { p_story_id: id, p_lang: lang }),
    enabled: !!id,
  });
}

export type HomeSection = { kind: string; title: string | null; subtitle: string | null; config: Record<string, unknown> };
/** Server-driven Home layout. Home still draws its fixed rows today; this is ready for when it follows the server. */
export function useHomeLayout() {
  const lang = useLang();
  return useQuery({ queryKey: ['home-layout', lang], queryFn: () => rpc<HomeSection[]>('home_layout_for', { p_lang: lang }) });
}

type ReelRow = Database['public']['Functions']['reels_feed_for']['Returns'][number];
/** Generated types mark every column non-null; these are the ones that can actually be null. */
export type Reel = Pick<ReelRow, 'id' | 'text'> & {
  kind: 'quote' | 'clip';
  attribution: string | null; media_url: string | null; duration_sec: number | null; gita: string | null;
  story_id: string | null; story_title: string | null; story_episode: number | null;
};
export function useReels(limit = 20) {
  const lang = useLang();
  // Reels are shuffled server-side: cache for the session, don't refetch on focus.
  return useQuery({ queryKey: ['reels', lang, limit], queryFn: () => rpc<Reel[]>('reels_feed_for', { p_lang: lang, p_limit: limit }), staleTime: Infinity });
}

/** The episode the user is partway through (latest unfinished listening_progress row). */
export function useInProgress() {
  return useQuery({
    queryKey: ['in-progress'],
    queryFn: async () => {
      await ensureSession();
      const { data, error } = await supabase.from('listening_progress')
        .select('story_id, position_sec').is('completed_at', null).gt('position_sec', 0)
        .order('updated_at', { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data ? { storyId: data.story_id, positionSec: data.position_sec } : null;
    },
  });
}

export type HistoryRow = { storyId: string; positionSec: number; completed: boolean };

/** Everything the user has started, most recent first (listening_progress). */
export function useHistory() {
  return useQuery({
    queryKey: ['history'],
    queryFn: async (): Promise<HistoryRow[]> => {
      await ensureSession();
      const { data, error } = await supabase.from('listening_progress')
        .select('story_id, position_sec, completed_at')
        .order('updated_at', { ascending: false }).limit(100);
      if (error) throw error;
      return data.map(r => ({ storyId: r.story_id, positionSec: r.position_sec, completed: !!r.completed_at }));
    },
  });
}

export type NotifPrefs = { notif_new_episodes: boolean; notif_daily_verse: boolean; notif_resume: boolean; notif_request_ready: boolean };
export type NotifKey = keyof NotifPrefs;
const NO_NOTIFS: NotifPrefs = { notif_new_episodes: false, notif_daily_verse: false, notif_resume: false, notif_request_ready: false };

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      await ensureSession();
      const { data, error } = await supabase.from('profiles')
        .select('streak_count, best_streak, language, notif_new_episodes, notif_daily_verse, notif_resume, notif_request_ready')
        .maybeSingle();
      if (error) throw error;
      return data ?? { streak_count: 0, best_streak: 0, language: 'en', ...NO_NOTIFS };
    },
  });
}

/**
 * Sets one notification flag. The cached profile changes at once; on failure it is rolled back.
 * set_notification_prefs leaves any argument passed as null unchanged.
 */
export function useSetNotifPref() {
  return useMutation({
    mutationFn: ({ key, on }: { key: NotifKey; on: boolean }) => rpc<void>('set_notification_prefs', {
      p_new_episodes: key === 'notif_new_episodes' ? on : null,
      p_daily_verse: key === 'notif_daily_verse' ? on : null,
      p_resume: key === 'notif_resume' ? on : null,
      p_request_ready: key === 'notif_request_ready' ? on : null,
    }),
    onMutate: async ({ key, on }) => {
      await queryClient.cancelQueries({ queryKey: ['profile'] });
      const prev = queryClient.getQueryData<ProfileData>(['profile']);
      if (prev) queryClient.setQueryData<ProfileData>(['profile'], { ...prev, [key]: on });
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) queryClient.setQueryData(['profile'], ctx.prev); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
}
type ProfileData = NonNullable<ReturnType<typeof useProfile>['data']>;

export type SaveRow = { storyId: string; savedAt: string };

/** The user's saved stories, newest first (my_saves). */
export function useSaves() {
  return useQuery({
    queryKey: ['saves'],
    queryFn: async () => (await rpc<{ story_id: string; saved_at: string }[]>('my_saves'))
      .map((r): SaveRow => ({ storyId: r.story_id, savedAt: r.saved_at })),
  });
}

export function useIsSaved(storyId?: string) {
  const { data } = useSaves();
  return !!storyId && !!data?.some(r => r.storyId === storyId);
}

/** toggle_save with an optimistic update: the bookmark flips at once and rolls back if the call fails. */
export function useToggleSave() {
  return useMutation({
    mutationFn: (storyId: string) => rpc<boolean>('toggle_save', { p_story_id: storyId }),
    onMutate: async storyId => {
      await queryClient.cancelQueries({ queryKey: ['saves'] });
      const prev = queryClient.getQueryData<SaveRow[]>(['saves']) ?? [];
      const saved = prev.some(r => r.storyId === storyId);
      queryClient.setQueryData<SaveRow[]>(['saves'], saved
        ? prev.filter(r => r.storyId !== storyId)
        : [{ storyId, savedAt: new Date().toISOString() }, ...prev]);
      return { prev };
    },
    onError: (_e, _id, ctx) => { if (ctx) queryClient.setQueryData(['saves'], ctx.prev); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['saves'] }),
  });
}

/** request_story(area | null, feeling | null). The server rate-limits to 20 per 24h. */
export function useRequestStory() {
  return useMutation({
    mutationFn: (v: { area: Area | null; feeling: Feeling | null }) =>
      rpc<void>('request_story', { p_area: v.area ?? undefined, p_feeling: v.feeling ?? undefined }),
  });
}

export function useJoinSageWaitlist() {
  return useMutation({ mutationFn: () => rpc<void>('join_sage_waitlist') });
}

/** log_listen -> { streak }. Call on pause / every ~15s / completion. */
export async function logListen(storyId: string, positionSec: number, completed: boolean): Promise<{ streak: number }> {
  const res = await rpc<{ streak: number }>('log_listen', { p_story_id: storyId, p_position_sec: Math.floor(positionSec), p_completed: completed });
  queryClient.invalidateQueries({ queryKey: ['in-progress'] });
  queryClient.invalidateQueries({ queryKey: ['history'] });
  queryClient.invalidateQueries({ queryKey: ['profile'] });
  return res;
}

export const recordChoice = (storyId: string, position: 1 | 2 | 3) => rpc<void>('record_choice', { p_story_id: storyId, p_position: position });

/** Signed audio URL (valid 1h, cached 50 min). clip: part1 | part2 | full. */
export function getAudioUrl(storyId: string, lang: 'en' | 'hi', clip: Clip) {
  return queryClient.fetchQuery({
    queryKey: ['audio', storyId, lang, clip],
    staleTime: AUDIO_STALE,
    queryFn: async () => {
      await ensureSession();
      const { data, error } = await supabase.functions.invoke<{ url: string; expires_in: number }>('get-audio-url', { body: { story_id: storyId, lang, clip } });
      if (error) throw error;
      return data!.url;
    },
  });
}
