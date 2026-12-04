-- Profile backend: saves (library), notification topic flags, device tokens.
-- Applied to the live project on 2026-12-04. Account deletion relies on the
-- existing ON DELETE CASCADE foreign keys to auth.users (see delete-account function).

create table public.saves (
  user_id uuid not null references auth.users(id) on delete cascade,
  story_id uuid not null references public.stories(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, story_id)
);
create index saves_user_created_idx on public.saves (user_id, created_at desc);
alter table public.saves enable row level security;
create policy "read own saves" on public.saves for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.toggle_save(p_story_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if exists (select 1 from public.saves where user_id = uid and story_id = p_story_id) then
    delete from public.saves where user_id = uid and story_id = p_story_id;
    return false;
  end if;
  if not exists (select 1 from public.stories s where s.id = p_story_id and public.story_is_live(s)) then
    raise exception 'story not found' using errcode = 'P0002';
  end if;
  insert into public.saves (user_id, story_id) values (uid, p_story_id);
  return true;
end $$;

create or replace function public.my_saves()
returns table (story_id uuid, saved_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select s.story_id, s.created_at from public.saves s
  where s.user_id = (select auth.uid()) order by s.created_at desc
$$;

alter table public.profiles
  add column notif_new_episodes boolean not null default false,
  add column notif_daily_verse boolean not null default false,
  add column notif_resume boolean not null default false,
  add column notif_request_ready boolean not null default false;

create or replace function public.set_notification_prefs(
  p_new_episodes boolean, p_daily_verse boolean, p_resume boolean, p_request_ready boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  update public.profiles set
    notif_new_episodes = coalesce(p_new_episodes, notif_new_episodes),
    notif_daily_verse = coalesce(p_daily_verse, notif_daily_verse),
    notif_resume = coalesce(p_resume, notif_resume),
    notif_request_ready = coalesce(p_request_ready, notif_request_ready)
  where id = uid;
end $$;

create table public.device_tokens (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('android','ios')),
  updated_at timestamptz not null default now()
);
create index device_tokens_user_idx on public.device_tokens (user_id);
alter table public.device_tokens enable row level security;
create policy "read own tokens" on public.device_tokens for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.register_device_token(p_token text, p_platform text)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.device_tokens (token, user_id, platform)
  values (p_token, uid, p_platform)
  on conflict (token) do update set user_id = excluded.user_id, platform = excluded.platform, updated_at = now();
end $$;

create or replace function public.unregister_device_token(p_token text)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  delete from public.device_tokens where token = p_token and user_id = uid;
end $$;

revoke all on function public.toggle_save(uuid) from public, anon;
revoke all on function public.my_saves() from public, anon;
revoke all on function public.set_notification_prefs(boolean,boolean,boolean,boolean) from public, anon;
revoke all on function public.register_device_token(text,text) from public, anon;
revoke all on function public.unregister_device_token(text) from public, anon;
grant execute on function public.toggle_save(uuid) to authenticated;
grant execute on function public.my_saves() to authenticated;
grant execute on function public.set_notification_prefs(boolean,boolean,boolean,boolean) to authenticated;
grant execute on function public.register_device_token(text,text) to authenticated;
grant execute on function public.unregister_device_token(text) to authenticated;
