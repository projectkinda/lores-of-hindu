-- Row level security on every table. Default is "no access"; each policy opens
-- exactly what the app needs. Clients never write content tables.

do $$ declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Public, non-secret reference data
create policy "read languages" on public.languages for select to anon, authenticated using (enabled);
create policy "read settings" on public.app_settings for select to anon, authenticated using (true);
-- app_settings must only ever hold non-secret values (e.g. the public storage URL).

-- Content: visible only when published / live
create policy "read live epics" on public.epics for select to anon, authenticated using (published);
create policy "read live epic text" on public.epic_text for select to anon, authenticated
  using (exists (select 1 from public.epics e where e.id = epic_id and e.published));
create policy "read live seasons" on public.seasons for select to anon, authenticated
  using (published and exists (select 1 from public.epics e where e.id = epic_id and e.published));
create policy "read live season text" on public.season_text for select to anon, authenticated
  using (exists (select 1 from public.seasons se join public.epics e on e.id = se.epic_id
                 where se.id = season_id and se.published and e.published));
create policy "read live stories" on public.stories for select to anon, authenticated
  using (public.story_is_live(stories));

create policy "read live story text" on public.story_text for select to anon, authenticated
  using (exists (select 1 from public.stories s where s.id = story_id and public.story_is_live(s)));
create policy "read live choices" on public.story_choices for select to anon, authenticated
  using (exists (select 1 from public.stories s where s.id = story_id and public.story_is_live(s)));
create policy "read live areas" on public.story_areas for select to anon, authenticated
  using (exists (select 1 from public.stories s where s.id = story_id and public.story_is_live(s)));
create policy "read live feelings" on public.story_feelings for select to anon, authenticated
  using (exists (select 1 from public.stories s where s.id = story_id and public.story_is_live(s)));
-- story_audio: no client policy. Paths are handed out only via audio_path_for().

create policy "read verses" on public.gita_verses for select to anon, authenticated using (true);
create policy "read verse meanings" on public.gita_meaning for select to anon, authenticated using (true);

create policy "read live reels" on public.reels for select to anon, authenticated
  using (published and (story_id is null or exists (
    select 1 from public.stories s where s.id = story_id and public.story_is_live(s))));

create policy "read home sections" on public.home_sections for select to anon, authenticated using (enabled);
create policy "read home section text" on public.home_section_text for select to anon, authenticated
  using (exists (select 1 from public.home_sections h where h.id = section_id and h.enabled));

-- User data: own rows only. Progress, picks and streaks change only through RPCs.
create policy "read own profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.profiles from anon, authenticated;
grant update (display_name, language) on public.profiles to authenticated;

create policy "read own progress" on public.listening_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy "read own picks" on public.choice_picks for select to authenticated
  using (user_id = (select auth.uid()));
-- story_requests, sage_waitlist: no client policies (RPC only).

-- Clients may only read. Writes go through the RPCs above.
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
grant update (display_name, language) on public.profiles to authenticated;
grant select on all tables in schema public to anon, authenticated;
