-- Per-user data. Every row belongs to auth.users and is only visible to its owner.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  language text not null default 'en' references public.languages,
  streak_count int not null default 0,
  best_streak int not null default 0,
  last_active_date date,
  created_at timestamptz not null default now()
);

create table public.listening_progress (
  user_id uuid not null references auth.users on delete cascade,
  story_id uuid not null references public.stories on delete cascade,
  position_sec int not null default 0 check (position_sec >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, story_id)
);
create index on public.listening_progress (story_id);
create index on public.listening_progress (user_id, updated_at desc);

create table public.choice_picks (
  user_id uuid not null references auth.users on delete cascade,
  story_id uuid not null references public.stories on delete cascade,
  position int not null check (position between 1 and 3),
  created_at timestamptz not null default now(),
  primary key (user_id, story_id)
);
create index on public.choice_picks (story_id);

create table public.story_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  area public.area,
  feeling public.feeling,
  created_at timestamptz not null default now()
);
create index on public.story_requests (user_id, created_at);

create table public.sage_waitlist (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

-- Create a profile automatically when anyone signs up (anonymous included).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
