import { QueryClient } from '@tanstack/react-query';

export const FEED_STALE = 5 * 60 * 1000;      // feeds: 5 min
export const AUDIO_STALE = 50 * 60 * 1000;    // signed audio URLs last 1h; refresh at 50 min

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: FEED_STALE, retry: 1 } },
});
