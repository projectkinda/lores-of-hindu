-- The app's API. Reads are SECURITY INVOKER (row level security still applies).
-- Writes are SECURITY DEFINER RPCs: the only way a client can change data,
-- so rules like streaks and rate limits can't be bypassed.

-- ---------- helpers ----------

-- Public URL for a file in a public bucket ("art", "reels").
create function public.public_file_url(p_bucket text, p_path text) returns text
language sql stable security definer set search_path = '' as $$
  select case when p_path is null or p_path = '' then null else
    (select value from public.app_settings where key = 'public_storage_url')
    || '/storage/v1/object/public/' || p_bucket || '/' || p_path end
$$;

create function public.ist_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

-- ---------- reads ----------

-- Every live episode, with text in p_lang and English as a per-field fallback.
create function public.stories_feed_for(p_lang text default 'en')
returns table (
  id uuid, slug text, epic text, season text, season_number int, season_title text,
  episode int, title text, hook text, minutes int, has_choice boolean, gita text,
  free boolean, areas text[], feelings text[], art_url text, sort_order int
)
language sql stable security invoker set search_path = '' as $$
  select s.id, s.slug, e.slug, se.slug, se.number,
         coalesce(stl.title, ste.title),
         s.episode,
         coalesce(tl.title, te.title),
         coalesce(tl.hook, te.hook),
         s.minutes, s.has_choice,
         case when s.gita_chapter is null then null else s.gita_chapter || '.' || s.gita_verse end,
         s.free,
         coalesce((select array_agg(a.area::text order by a.area) from public.story_areas a where a.story_id = s.id), '{}'),
         coalesce((select array_agg(f.feeling::text order by f.feeling) from public.story_feelings f where f.story_id = s.id), '{}'),
         public.public_file_url('art', s.art_path),
         s.sort_order
  from public.stories s
  join public.seasons se on se.id = s.season_id
  join public.epics e on e.id = se.epic_id
  left join public.story_text te on te.story_id = s.id and te.lang = 'en'
  left join public.story_text tl on tl.story_id = s.id and tl.lang = p_lang
  left join public.season_text ste on ste.season_id = se.id and ste.lang = 'en'
  left join public.season_text stl on stl.season_id = se.id and stl.lang = p_lang
  where public.story_is_live(s)
  order by e.sort_order, se.number, s.episode
$$;

create view public.stories_feed with (security_invoker = true) as
  select * from public.stories_feed_for('en');

-- Everything the player needs for one episode. Null if not live.
create function public.episode_detail(p_story_id uuid, p_lang text default 'en')
returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'id', s.id,
    'title', coalesce(tl.title, te.title),
    'has_choice', s.has_choice,
    'choice_prompt', coalesce(tl.choice_prompt, te.choice_prompt),
    'choices', case when s.has_choice then coalesce((
        select jsonb_agg(jsonb_build_object('position', c.position, 'label', c.label,
                 'detail', c.detail, 'short_answer', c.short_answer) order by c.position)
        from public.story_choices c
        where c.story_id = s.id
          and c.lang = case when exists (select 1 from public.story_choices x
                                         where x.story_id = s.id and x.lang = p_lang)
                            then p_lang else 'en' end), '[]'::jsonb) else '[]'::jsonb end,
    'closing_line', coalesce(tl.closing_line, te.closing_line),
    'reflection_question', coalesce(tl.reflection_question, te.reflection_question),
    'clips', coalesce((select jsonb_agg(distinct a.clip::text) from public.story_audio a where a.story_id = s.id), '[]'::jsonb),
    'gita', case when s.gita_chapter is null then null else (
        select jsonb_build_object(
          'ref', g.chapter || '.' || g.verse,
          'devanagari', g.devanagari,
          'transliteration', g.transliteration,
          'meaning', coalesce(ml.meaning, me.meaning),
          'reflection_question', coalesce(ml.reflection_question, me.reflection_question),
          'has_chant', g.chant_audio_path is not null)
        from public.gita_verses g
        left join public.gita_meaning me on me.chapter = g.chapter and me.verse = g.verse and me.lang = 'en'
        left join public.gita_meaning ml on ml.chapter = g.chapter and ml.verse = g.verse and ml.lang = p_lang
        where g.chapter = s.gita_chapter and g.verse = s.gita_verse) end,
    'source_ref', s.source_ref
  )
  from public.stories s
  left join public.story_text te on te.story_id = s.id and te.lang = 'en'
  left join public.story_text tl on tl.story_id = s.id and tl.lang = p_lang
  where s.id = p_story_id and public.story_is_live(s)
$$;

-- Shuffled Reels feed. Uses p_lang reels if any exist, otherwise English.
create function public.reels_feed_for(p_lang text default 'en', p_limit int default 20)
returns table (
  id uuid, kind text, text text, attribution text, media_url text, duration_sec int,
  gita text, story_id uuid, story_title text, story_episode int
)
language sql volatile security invoker set search_path = '' as $$
  with pick as (
    select case when exists (select 1 from public.reels where published and lang = p_lang)
                then p_lang else 'en' end as lang
  )
  select r.id, r.kind::text, r.text, r.attribution,
         public.public_file_url('reels', r.media_path), r.duration_sec,
         case when r.gita_chapter is null then null else r.gita_chapter || '.' || r.gita_verse end,
         s.id, coalesce(tl.title, te.title), s.episode
  from public.reels r
  cross join pick
  left join public.stories s on s.id = r.story_id and public.story_is_live(s)
  left join public.story_text te on te.story_id = s.id and te.lang = 'en'
  left join public.story_text tl on tl.story_id = s.id and tl.lang = p_lang
  where r.published and r.lang = pick.lang
    and (r.story_id is null or s.id is not null)
  order by -ln(greatest(random(), 1e-9)) / r.weight
  limit least(greatest(coalesce(p_limit, 20), 1), 50)
$$;

-- Home sections, in order, with titles in p_lang (English fallback).
create function public.home_layout_for(p_lang text default 'en')
returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'kind', h.kind,
           'title', coalesce(tl.title, te.title),
           'subtitle', coalesce(tl.subtitle, te.subtitle),
           'config', h.config) order by h.position), '[]'::jsonb)
  from public.home_sections h
  left join public.home_section_text te on te.section_id = h.id and te.lang = 'en'
  left join public.home_section_text tl on tl.section_id = h.id and tl.lang = p_lang
  where h.enabled
    and (h.starts_at is null or h.starts_at <= now())
    and (h.ends_at is null or h.ends_at > now())
$$;

-- ---------- writes (RPCs) ----------

create function public.log_listen(p_story_id uuid, p_position_sec int, p_completed boolean default false)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  today date := public.ist_today();
  prof public.profiles;
  new_streak int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not exists (select 1 from public.stories s where s.id = p_story_id and public.story_is_live(s)) then
    raise exception 'story not found' using errcode = 'P0002';
  end if;

  insert into public.listening_progress as lp (user_id, story_id, position_sec, completed_at, updated_at)
  values (uid, p_story_id, greatest(coalesce(p_position_sec, 0), 0),
          case when p_completed then now() end, now())
  on conflict (user_id, story_id) do update
    set position_sec = excluded.position_sec,
        completed_at = coalesce(lp.completed_at, excluded.completed_at),
        updated_at = now();

  insert into public.profiles (id) values (uid) on conflict do nothing;
  select * into prof from public.profiles where id = uid for update;

  new_streak := case
    when prof.last_active_date = today then prof.streak_count
    when prof.last_active_date = today - 1 then prof.streak_count + 1
    else 1 end;

  update public.profiles
     set streak_count = new_streak,
         best_streak = greatest(best_streak, new_streak),
         last_active_date = today
   where id = uid;

  return jsonb_build_object('streak', new_streak);
end $$;

create function public.record_choice(p_story_id uuid, p_position int)
returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not exists (select 1 from public.stories s
                 where s.id = p_story_id and s.has_choice and public.story_is_live(s)) then
    raise exception 'story not found or has no choice' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.story_choices c
                 where c.story_id = p_story_id and c.position = p_position) then
    raise exception 'no such choice' using errcode = '22023';
  end if;
  insert into public.choice_picks (user_id, story_id, position)
  values (uid, p_story_id, p_position)
  on conflict (user_id, story_id) do update set position = excluded.position, created_at = now();
end $$;

create function public.request_story(p_area public.area default null, p_feeling public.feeling default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_area is null and p_feeling is null then
    raise exception 'pick an area or a feeling' using errcode = '22023';
  end if;
  if (select count(*) from public.story_requests
      where user_id = uid and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'too many requests today' using errcode = '54000';
  end if;
  insert into public.story_requests (user_id, area, feeling) values (uid, p_area, p_feeling);
end $$;

create function public.join_sage_waitlist()
returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.sage_waitlist (user_id) values (uid) on conflict do nothing;
end $$;

-- Where an episode's audio file lives, after access checks.
-- Called by the get-audio-url Edge Function (as the user), which then signs the path.
create function public.audio_path_for(p_story_id uuid, p_lang text, p_clip public.clip)
returns text
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid(); st public.stories; result text;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select * into st from public.stories where id = p_story_id;
  if not found or not public.story_is_live(st) then
    raise exception 'story not found' using errcode = 'P0002';
  end if;

  -- TODO(premium): when subscriptions ship, if not st.free, check
  -- public.entitlements (fed by RevenueCat webhooks) for uid and raise
  -- 'subscription required' (errcode '42501') if there is no active one.

  select path into result from public.story_audio
   where story_id = p_story_id and clip = p_clip
   order by (lang = p_lang) desc, (lang = 'en') desc
   limit 1;
  if result is null then raise exception 'audio not available yet' using errcode = 'P0002'; end if;
  return result;
end $$;

-- Where a verse's chant audio lives (verses are free for everyone).
create function public.chant_path_for(p_chapter int, p_verse int)
returns text
language sql stable security definer set search_path = '' as $$
  select chant_audio_path from public.gita_verses
  where chapter = p_chapter and verse = p_verse and auth.uid() is not null
$$;

-- ---------- who may call what ----------

revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function
  public.stories_feed_for(text), public.episode_detail(uuid, text),
  public.reels_feed_for(text, int), public.home_layout_for(text),
  public.public_file_url(text, text), public.story_is_live(public.stories), public.ist_today()
to anon, authenticated;

grant execute on function
  public.log_listen(uuid, int, boolean), public.record_choice(uuid, int),
  public.request_story(public.area, public.feeling), public.join_sage_waitlist(),
  public.audio_path_for(uuid, text, public.clip), public.chant_path_for(int, int)
to authenticated;

grant select on public.stories_feed to anon, authenticated;
