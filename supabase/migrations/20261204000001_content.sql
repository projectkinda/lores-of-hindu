-- Content: epics → seasons → stories (episodes), plus text per language,
-- choices, tags, audio, Gita verses and reels.
-- Content is written by us (service role / dashboard). Apps only read it.

create type public.area as enum ('work', 'love', 'family', 'money', 'health');
create type public.feeling as enum ('stuck', 'anxious', 'unfair', 'grief', 'ego', 'temptation', 'anger', 'greed');
create type public.clip as enum ('part1', 'part2', 'full');
create type public.reel_kind as enum ('quote', 'clip');

-- Languages are rows, not an enum, so adding Telugu later is just an insert.
create table public.languages (
  code text primary key check (code ~ '^[a-z]{2}$'),
  name text not null,
  enabled boolean not null default true
);

-- Small key/value settings the backend needs (e.g. the public storage URL).
create table public.app_settings (
  key text primary key,
  value text not null
);

create table public.epics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.epic_text (
  epic_id uuid not null references public.epics on delete cascade,
  lang text not null references public.languages,
  title text not null,
  primary key (epic_id, lang)
);

create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  epic_id uuid not null references public.epics on delete cascade,
  number int not null check (number > 0),
  slug text not null unique,
  source_book text,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (epic_id, number)
);
create table public.season_text (
  season_id uuid not null references public.seasons on delete cascade,
  lang text not null references public.languages,
  title text not null,
  subtitle text,
  primary key (season_id, lang)
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  season_id uuid not null references public.seasons on delete cascade,
  episode int not null check (episode > 0),
  sort_order int not null default 0,
  minutes int not null default 0 check (minutes >= 0),
  has_choice boolean not null default true,
  gita_chapter int check (gita_chapter between 1 and 18),
  gita_verse int check (gita_verse > 0),
  free boolean not null default false,
  published boolean not null default false,
  release_at timestamptz,                -- optional schedule; null = live when published
  art_path text,                         -- path inside the "art" bucket
  source_ref text,                       -- e.g. 'Adi Parva, Sambhava, Sections 97–100'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (season_id, episode),
  check ((gita_chapter is null) = (gita_verse is null))
);

create table public.story_text (
  story_id uuid not null references public.stories on delete cascade,
  lang text not null references public.languages,
  title text not null,
  hook text,
  choice_prompt text,
  closing_line text,
  reflection_question text,
  transcript text,
  primary key (story_id, lang)
);

create table public.story_choices (
  story_id uuid not null references public.stories on delete cascade,
  lang text not null references public.languages,
  position int not null check (position between 1 and 3),
  label text not null,
  detail text,
  short_answer text not null,
  primary key (story_id, lang, position)
);

create table public.story_areas (
  story_id uuid not null references public.stories on delete cascade,
  area public.area not null,
  primary key (story_id, area)
);
create table public.story_feelings (
  story_id uuid not null references public.stories on delete cascade,
  feeling public.feeling not null,
  primary key (story_id, feeling)
);

create table public.story_audio (
  story_id uuid not null references public.stories on delete cascade,
  lang text not null references public.languages,
  clip public.clip not null,
  path text not null,                    -- path inside the private "audio" bucket
  duration_sec int check (duration_sec >= 0),
  primary key (story_id, lang, clip)
);

create table public.gita_verses (
  chapter int not null check (chapter between 1 and 18),
  verse int not null check (verse > 0),
  devanagari text,
  transliteration text,
  chant_audio_path text,                 -- path inside the "audio" bucket
  primary key (chapter, verse)
);
create table public.gita_meaning (
  chapter int not null,
  verse int not null,
  lang text not null references public.languages,
  meaning text not null,                 -- our own wording, never a copied translation
  reflection_question text,
  primary key (chapter, verse, lang),
  foreign key (chapter, verse) references public.gita_verses on delete cascade
);

create table public.reels (
  id uuid primary key default gen_random_uuid(),
  kind public.reel_kind not null,
  lang text not null references public.languages,
  story_id uuid references public.stories on delete set null,
  gita_chapter int,
  gita_verse int,
  text text not null,
  attribution text,
  media_path text,                       -- path inside the public "reels" bucket
  duration_sec int,
  weight int not null default 1 check (weight between 1 and 100),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check ((gita_chapter is null) = (gita_verse is null)),
  foreign key (gita_chapter, gita_verse) references public.gita_verses
);

-- Lookups and FK indexes
create index on public.seasons (epic_id);
create index on public.stories (season_id);
create index on public.stories (published, release_at, sort_order);
create index on public.story_text (lang);
create index on public.story_choices (lang);
create index on public.story_audio (lang);
create index on public.story_areas (area);
create index on public.story_feelings (feeling);
create index on public.reels (published, lang);
create index on public.reels (story_id);
create index on public.reels (gita_chapter, gita_verse);
create index on public.gita_meaning (lang);
create index on public.epic_text (lang);
create index on public.season_text (lang);

-- Keep updated_at honest
create function public.touch_updated_at() returns trigger language plpgsql
set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;
create trigger stories_touch before update on public.stories
  for each row execute function public.touch_updated_at();

-- "Is this story visible to listeners right now?" in one place.
create function public.story_is_live(s public.stories) returns boolean
language sql stable set search_path = '' as $$
  select s.published
     and (s.release_at is null or s.release_at <= now())
     and exists (select 1 from public.seasons se join public.epics e on e.id = se.epic_id
                 where se.id = s.season_id and se.published and e.published)
$$;
