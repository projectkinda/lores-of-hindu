-- Server-driven Home: which sections show, in what order, with what title.
-- Change Home from the database without shipping an app update.
-- The app knows how to draw each `kind`; the backend decides which ones appear.

create table public.home_sections (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  kind text not null check (kind in (
    'hero',            -- big banner: start here / up next / a featured story
    'continue',        -- mini player for the episode in progress (app-side)
    'areas',           -- "What's it about" image tiles
    'feeling_row',     -- a row of stories for one feeling (config.feeling)
    'season_row',      -- a season in story order (config.season)
    'story_list',      -- a hand-picked row (config.slugs)
    'sage_teaser'      -- "Ask the Sage" card
  )),
  config jsonb not null default '{}'::jsonb,
  enabled boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz
);
create index on public.home_sections (enabled, position);

create table public.home_section_text (
  section_id uuid not null references public.home_sections on delete cascade,
  lang text not null references public.languages,
  title text,
  subtitle text,
  primary key (section_id, lang)
);
create index on public.home_section_text (lang);
