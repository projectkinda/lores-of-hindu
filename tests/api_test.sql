-- Behaviour tests. Run against a freshly seeded database.
-- Each check raises an exception on failure, so the run stops at the first problem.
\set ON_ERROR_STOP 1
\pset pager off

create or replace function pg_temp.ok(cond boolean, what text) returns void language plpgsql as $$
begin if cond is not true then raise exception 'FAIL: %', what; end if; raise notice 'ok   %', what; end $$;

create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', coalesce(u::text, ''), false); end $$;

-- two users (signing up creates their profiles)
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
select pg_temp.ok((select count(*) from public.profiles) = 2, 'signup creates a profile');

-- ======================= reads as an anonymous visitor
set role anon;
select pg_temp.ok((select count(*) from public.stories_feed) = 23, 'feed shows all 23 episodes');
select pg_temp.ok((select string_agg(episode::text, ',' order by sort_order) from public.stories_feed_for('en'))
  = '1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23', 'feed is in story order');
select pg_temp.ok((select gita from public.stories_feed where slug = 'the-birds-eye') = '2.41', 'Bird''s Eye carries Gita 2.41');
select pg_temp.ok((select count(*) from public.stories_feed where gita is not null) = 1, 'only episodes with a verse have one');
select pg_temp.ok((select areas from public.stories_feed where slug = 'the-river-goddess') = '{love,family}', 'areas come through as text[]');
select pg_temp.ok((select title from public.stories_feed_for('hi') where episode = 1) = 'The River Goddess', 'Hindi falls back to English title');
select pg_temp.ok((select season_title from public.stories_feed_for('hi') limit 1) = 'आरंभ', 'Hindi season title used when present');
select pg_temp.ok((select jsonb_array_length(public.home_layout_for('en'))) = 8, 'home layout has 8 sections');
select pg_temp.ok((public.home_layout_for('hi') -> 3 ->> 'title') = 'अटके हुए हैं?', 'home titles in Hindi');
select pg_temp.ok((select count(*) from public.reels_feed_for('hi', 20)) = 2, 'reels fall back to English');
select pg_temp.ok(jsonb_array_length(public.episode_detail(
  (select id from public.stories where slug = 'the-river-goddess'), 'en') -> 'choices') = 3, 'episode 1 has 3 choices');
select pg_temp.ok((public.episode_detail((select id from public.stories where slug = 'the-birds-eye'), 'en') -> 'gita' ->> 'ref') = '2.41',
  'episode detail includes the verse');
select pg_temp.ok((select count(*) from public.story_audio) = 0, 'audio paths are not readable directly');

-- anonymous visitors can't write
do $$ begin
  begin perform public.join_sage_waitlist(); raise exception 'FAIL: anon wrote';
  exception when insufficient_privilege then raise notice 'ok   anon cannot call write RPCs'; end;
end $$;
do $$ begin
  begin insert into public.stories (slug, season_id, episode) values ('x', gen_random_uuid(), 99); raise exception 'FAIL: anon inserted';
  exception when insufficient_privilege then raise notice 'ok   anon cannot write content'; end;
end $$;
reset role;

-- ======================= unpublished / scheduled content is hidden
update public.stories set published = false where episode = 23;
update public.stories set release_at = now() + interval '1 day' where episode = 22;
set role anon;
select pg_temp.ok((select count(*) from public.stories_feed) = 21, 'unpublished and future episodes are hidden');
select pg_temp.ok(public.episode_detail((select id from public.stories where episode = 22 limit 1), 'en') is null, 'hidden episode has no detail');
reset role;
update public.stories set published = true, release_at = null where episode in (22, 23);

-- ======================= user A
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
set role authenticated;

select pg_temp.ok((public.log_listen((select id from public.stories_feed where episode = 1), 120, false) ->> 'streak')::int = 1, 'first listen starts streak at 1');
select pg_temp.ok((public.log_listen((select id from public.stories_feed where episode = 1), 400, true) ->> 'streak')::int = 1, 'same day keeps streak');
select pg_temp.ok((select completed_at is not null and position_sec = 400 from public.listening_progress), 'progress saved and completed');
select public.record_choice((select id from public.stories_feed where episode = 1), 2);
select pg_temp.ok((select position from public.choice_picks) = 2, 'choice recorded');
do $$ begin
  begin perform public.record_choice((select id from public.stories_feed where episode = 4), 1); raise exception 'FAIL: choice on no-choice episode';
  exception when no_data_found then raise notice 'ok   no choice allowed on an episode without one'; end;
end $$;
select public.join_sage_waitlist(); select public.join_sage_waitlist();
select public.request_story('health', null);

-- can't fake progress or streaks directly
do $$ begin
  begin update public.profiles set streak_count = 999; raise exception 'FAIL: streak edited';
  exception when insufficient_privilege then raise notice 'ok   streak cannot be edited directly'; end;
end $$;
update public.profiles set language = 'hi';
select pg_temp.ok((select language from public.profiles) = 'hi', 'user can change own language');
reset role;

-- streak maths across Indian calendar days
update public.profiles set last_active_date = public.ist_today() - 1 where id = '00000000-0000-0000-0000-00000000000a';
set role authenticated;
select pg_temp.ok((public.log_listen((select id from public.stories_feed where episode = 2), 10, false) ->> 'streak')::int = 2, 'listening the next day adds to streak');
reset role;
update public.profiles set last_active_date = public.ist_today() - 3 where id = '00000000-0000-0000-0000-00000000000a';
set role authenticated;
select pg_temp.ok((public.log_listen((select id from public.stories_feed where episode = 2), 20, false) ->> 'streak')::int = 1, 'missing days resets streak to 1');
select pg_temp.ok((select best_streak from public.profiles) = 2, 'best streak kept');

-- audio path rules
do $$ begin
  begin perform public.audio_path_for((select id from public.stories_feed where episode = 1), 'en', 'part1'); raise exception 'FAIL: got missing audio';
  exception when no_data_found then raise notice 'ok   missing audio reports not available'; end;
end $$;
reset role;
insert into public.story_audio (story_id, lang, clip, path)
select id, 'en', 'part1', 's1/ep01/part1-en.m4a' from public.stories where episode = 1;
set role authenticated;
select pg_temp.ok(public.audio_path_for((select id from public.stories_feed where episode = 1), 'hi', 'part1') = 's1/ep01/part1-en.m4a',
  'Hindi audio falls back to English');
reset role;

-- rate limit on requests
set role authenticated;
do $$ declare i int; begin
  for i in 1..19 loop perform public.request_story(null, 'greed'); end loop;
  begin perform public.request_story(null, 'greed'); raise exception 'FAIL: rate limit';
  exception when program_limit_exceeded then raise notice 'ok   21st request in a day is refused'; end;
end $$;
reset role;

-- ======================= user B sees only their own data
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
set role authenticated;
select pg_temp.ok((select count(*) from public.listening_progress) = 0, 'B cannot see A''s progress');
select pg_temp.ok((select count(*) from public.choice_picks) = 0, 'B cannot see A''s choices');
select pg_temp.ok((select count(*) from public.profiles) = 1, 'B sees only own profile');
select pg_temp.ok((select count(*) from public.story_requests) = 0, 'requests are private');
select pg_temp.ok((select count(*) from public.sage_waitlist) = 0, 'waitlist is private');
reset role;

-- ======================= every public table has RLS on
select pg_temp.ok(not exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity), 'RLS enabled on every table');

\echo 'ALL TESTS PASSED'
