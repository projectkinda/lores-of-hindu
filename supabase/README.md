# Backend (Supabase)

Everything the app needs that doesn't depend on content: database, sign-in, storage,
the API the app calls, and security rules. Real stories, art and audio drop in later.

```
supabase/
  migrations/
    …001_content.sql       epics → seasons → episodes, text per language, choices, tags, audio, Gita, reels
    …002_users.sql         profiles, progress, choices picked, requests, Sage waitlist
    …003_home_layout.sql   server-driven Home (which sections, in what order)
    …004_api.sql           read functions + write RPCs (the only way clients change data)
    …005_security.sql      row level security on every table
    …006_storage.sql       buckets: art (public), reels (public), audio (private)
  seed.sql                 placeholder Season 1 (23 episodes), Gita 2.41, 2 reels, Home layout
  functions/get-audio-url  signs audio links after the database checks access
tests/api_test.sql         37 behaviour checks (feed, fallbacks, hiding, streaks, privacy, limits)
local/                     local-only test harness (fake Supabase auth/storage + run script)
```

## Going live (once we pick the Supabase project)

1. `supabase link --project-ref <ref>`
2. `supabase db push` (applies migrations), then run `seed.sql` once in the SQL editor while content is placeholder.
3. Set the public storage URL: `update app_settings set value = 'https://<ref>.supabase.co' where key = 'public_storage_url';`
4. Turn on **Anonymous sign-ins** (Authentication → Providers).
5. `supabase functions deploy get-audio-url`
6. `supabase gen types typescript --linked > types/supabase.ts` and copy into the app.
7. Run the security and performance advisors; fix anything flagged.

Test locally any time: `./local/run.sh && psql -h /tmp -p 5433 -U postgres -d kathaa -f tests/api_test.sql`

## How the app calls it

```ts
// once, on launch
if (!(await supabase.auth.getSession()).data.session) await supabase.auth.signInAnonymously();

// reads (cache these with TanStack Query)
supabase.rpc('home_layout_for',  { p_lang })                 // Home sections, in order
supabase.rpc('stories_feed_for', { p_lang })                 // all live episodes
supabase.rpc('episode_detail',   { p_story_id, p_lang })     // when an episode opens
supabase.rpc('reels_feed_for',   { p_lang, p_limit: 20 })    // Reels tab
supabase.from('listening_progress').select('*')              // own progress (RLS)
supabase.from('profiles').select('*').single()               // own streak + language

// writes
supabase.rpc('log_listen',    { p_story_id, p_position_sec, p_completed })  // → { streak }
supabase.rpc('record_choice', { p_story_id, p_position })
supabase.rpc('request_story', { p_area, p_feeling })
supabase.rpc('join_sage_waitlist')
supabase.from('profiles').update({ language: 'hi' }).eq('id', uid)          // only name + language editable
supabase.functions.invoke('get-audio-url', { body: { story_id, lang, clip: 'part1' } })  // → { url }
supabase.functions.invoke('get-audio-url', { body: { verse: '2.41' } })                  // verse chant
```

## Rules the backend enforces

- Clients can only **read** content, and only what's published (and past its `release_at`, if set).
- Progress, choices, streaks, requests and the waitlist change **only through RPCs**, so they can't be faked.
- Streak days follow **India time**: same day keeps it, next day adds 1, a gap resets to 1.
- Hindi text, reels and audio **fall back to English** wherever Hindi is missing.
- "I want this" is limited to 20 a day per user.
- Audio is private; links are signed for 1 hour. Free vs paid is a marked TODO in `audio_path_for`.

## Media conventions (for Ragesh)

| What | Bucket | Path | Format |
|---|---|---|---|
| Episode audio | `audio` | `s1/ep01/part1-en.m4a`, `part2-hi.m4a`, or `full-en.m4a` (no-choice episodes) | AAC `.m4a`, mono, 64–96 kbps, 44.1 kHz, loudness −16 LUFS |
| Verse chant | `audio` | `gita/02-041.m4a` | same as above |
| Episode art | `art` | `s1/ep01/hero.webp`, `card.webp`, `poster.webp` | WebP; hero 1290×1620, card 816×528, poster 468×684 |
| Area tiles | `art` | `areas/work.webp` | WebP 444×312 |
| Reel clips | `reels` | `clips/<slug>.mp4` | MP4 H.264, 1080×1920, ≤ 60 s |
| Quote cards | `reels` | `quotes/<slug>.webp` | WebP 1080×1920 |

After uploading, add a row (e.g. `story_audio` with the path) and it's live.
