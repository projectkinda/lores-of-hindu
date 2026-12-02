// All data reads/writes go through these hooks. When the Supabase backend lands
// (`stories_feed` view + `request_story` / `join_sage_waitlist` / `log_listen` RPCs),
// only this folder changes, never the screens.
import { useMutation, useQuery } from '@tanstack/react-query';
import { Area, Feeling, Story, stories, inProgress } from '@/data/stories';

const delay = (ms = 120) => new Promise<void>(r => setTimeout(r, ms));
const requested: { area: Area | null; feeling: Feeling | null }[] = [];

export function useStories() {
  return useQuery({ queryKey: ['stories'], queryFn: async (): Promise<Story[]> => { await delay(); return stories; } });
}

export function useStory(id?: string) {
  return useQuery({ queryKey: ['story', id], queryFn: async () => { await delay(); return stories.find(s => s.id === id) ?? null; }, enabled: !!id });
}

/** The story the user is partway through (mini player), mocked until the backend exists. */
export function useInProgress() {
  return useQuery({ queryKey: ['in-progress'], queryFn: async () => { await delay(); return inProgress; } });
}

/** request_story(area text | null, feeling text | null) */
export function useRequestStory() {
  return useMutation({ mutationFn: async (v: { area: Area | null; feeling: Feeling | null }) => { await delay(); requested.push(v); } });
}

/** join_sage_waitlist() */
export function useJoinSageWaitlist() {
  return useMutation({ mutationFn: async () => { await delay(); } });
}

/** log_listen(story_id, position_sec, completed) -> { streak } */
export async function logListen(_storyId: string, _positionSec: number, _completed: boolean): Promise<{ streak: number }> {
  return { streak: 3 };
}
