import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import { QueryClient } from '@tanstack/react-query';

export const FEED_STALE = 5 * 60 * 1000;      // feeds: 5 min
export const AUDIO_STALE = 50 * 60 * 1000;    // signed audio URLs last 1h; refresh at 50 min
const PERSIST_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  // gcTime must outlive PERSIST_MAX_AGE, or persisted queries are dropped from storage early.
  defaultOptions: { queries: { staleTime: FEED_STALE, retry: 1, gcTime: PERSIST_MAX_AGE } },
});

// What Home needs to paint on relaunch. Not reels (shuffled per session), not audio (signed URLs expire).
// Saves and history too, so bookmarks and the Library tab show at once.
const PERSISTED = new Set(['stories', 'home-layout', 'profile', 'in-progress', 'saves', 'history']);

export const persister = createAsyncStoragePersister({ storage: AsyncStorage, key: 'query-cache', throttleTime: 2000 });

/** Home paints from this cache at once on relaunch; stale queries then refetch behind it. */
export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: PERSIST_MAX_AGE,
  buster: 'v1', // bump when a persisted query's data shape changes
  dehydrateOptions: {
    shouldDehydrateQuery: q => q.state.status === 'success' && PERSISTED.has(String(q.queryKey[0])),
  },
};
