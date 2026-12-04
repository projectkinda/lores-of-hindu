-- Development seed. Placeholder content so the app has something to show
-- before the real scripts, art and audio exist. Safe to re-run.
-- Real content replaces this through the dashboard or an import script.

insert into public.languages (code, name) values ('en', 'English'), ('hi', 'हिन्दी')
on conflict (code) do nothing;

-- Set to the real project URL after pushing, e.g. https://<ref>.supabase.co
insert into public.app_settings (key, value) values ('public_storage_url', 'http://127.0.0.1:54321')
on conflict (key) do nothing;

-- Epic + Season 1
insert into public.epics (slug, sort_order, published) values ('mahabharata', 1, true)
on conflict (slug) do nothing;
insert into public.epic_text (epic_id, lang, title)
select id, 'en', 'Mahabharata' from public.epics where slug = 'mahabharata'
union all select id, 'hi', 'महाभारत' from public.epics where slug = 'mahabharata'
on conflict do nothing;

insert into public.seasons (epic_id, number, slug, source_book, sort_order, published)
select id, 1, 's1-adi', 'Adi Parva', 1, true from public.epics where slug = 'mahabharata'
on conflict (slug) do nothing;
insert into public.season_text (season_id, lang, title, subtitle)
select id, 'en', 'The Beginning', 'Season 1 · Adi Parva' from public.seasons where slug = 's1-adi'
union all select id, 'hi', 'आरंभ', 'सीज़न 1 · आदि पर्व' from public.seasons where slug = 's1-adi'
on conflict do nothing;

-- Gita 2.41 (Sanskrit to be checked by a reviewer)
insert into public.gita_verses (chapter, verse, devanagari, transliteration) values
  (2, 41, 'व्यवसायात्मिका बुद्धिरेकेह कुरुनन्दन। बहुशाखा ह्यनन्ताश्च बुद्धयोऽव्यवसायिनाम्॥',
   'vyavasāyātmikā buddhir ekeha kuru-nandana bahu-śākhā hy anantāś ca buddhayo ''vyavasāyinām')
on conflict do nothing;
insert into public.gita_meaning (chapter, verse, lang, meaning, reflection_question) values
  (2, 41, 'en', 'A focused mind has one aim. An unsteady mind branches out endlessly.',
   'Where is your attention split right now?')
on conflict do nothing;

-- 23 episodes (placeholders: titles, tags and minutes from the content plan)
with s as (select id from public.seasons where slug = 's1-adi'),
ep (episode, slug, title, minutes, has_choice, gch, gvs, free, areas, feelings, hook) as (values
  (1,  'the-river-goddess',        'The River Goddess',          7, true,  null::int, null::int, true,  '{love,family}',  '{stuck,grief}',       'A king marries a mysterious woman on one condition: never question her.'),
  (2,  'the-terrible-vow',         'The Terrible Vow',           6, true,  null, null, true,  '{family,love}',  '{stuck,ego}',         'A son gives up everything so his father can be happy.'),
  (3,  'amba',                     'Amba',                       8, true,  null, null, true,  '{love}',         '{unfair,anger}',      'A princess is taken, then rejected, with nowhere left to go.'),
  (4,  'three-sons',               'Three Sons',                 6, false, null, null, false, '{family}',       '{unfair}',            'Three brothers are born. Only one can rule.'),
  (5,  'the-baby-in-the-river',    'The Baby in the River',      6, true,  null, null, false, '{family}',       '{anxious,grief}',     'A young princess, a boon from the Sun, and a basket on the water.'),
  (6,  'pandus-curse',             'Pandu''s Curse',             8, true,  null, null, false, '{health,family}','{grief,temptation}',  'One arrow on a hunt changes a king''s life forever.'),
  (7,  'the-return',               'The Return',                 6, true,  null, null, false, '{family}',       '{grief,unfair}',      'Five boys arrive at a court that doesn''t want them.'),
  (8,  'poison',                   'Poison',                     6, true,  null, null, false, '{family}',       '{ego,anger}',         'A cousin''s jealousy turns deadly.'),
  (9,  'dronas-grudge',            'Drona''s Grudge',            7, true,  null, null, false, '{money,work}',   '{anger,unfair}',      'A broken friendship makes a poor teacher the princes'' guru.'),
  (10, 'the-birds-eye',            'The Bird''s Eye',            5, true,  2,    41,   false, '{work}',         '{anxious}',           'A teacher asks his students one question. Only one answers right.'),
  (11, 'ekalavyas-thumb',          'Ekalavya''s Thumb',          6, true,  null, null, false, '{work}',         '{unfair}',            'A forest boy teaches himself, and his teacher demands a terrible fee.'),
  (12, 'the-curse-of-parashurama', 'The Curse of Parashurama',   7, true,  null, null, false, '{work}',         '{anxious}',           'Karna lies to learn from the greatest teacher alive.'),
  (13, 'a-crown-from-a-friend',    'A Crown from a Friend',      9, true,  null, null, false, '{work}',         '{unfair,ego}',        'An unknown archer is mocked for his birth, until a prince stands up.'),
  (14, 'dronas-fee',               'Drona''s Fee',               6, true,  null, null, false, '{work}',         '{ego,anger}',         'The teacher asks his students for one thing: a king, in chains.'),
  (15, 'the-house-of-lac',         'The House of Lac',           9, true,  null, null, false, '{family}',       '{anxious,greed}',     'A beautiful palace, built to burn.'),
  (16, 'hidimba',                  'Hidimba',                    7, true,  null, null, false, '{love}',         '{temptation}',        'In the forest, Bhima meets a demoness who falls for him.'),
  (17, 'the-demon-of-ekachakra',   'The Demon of Ekachakra',     7, true,  null, null, false, '{family,work}',  '{anxious}',           'A village sends one person a week to a demon. This week, it''s their host.'),
  (18, 'draupadis-swayamvara',     'Draupadi''s Swayamvara',     9, true,  null, null, false, '{love}',         '{ego}',               'A princess, a bow no king can string, and a stranger in disguise.'),
  (19, 'one-bride-five-husbands',  'One Bride, Five Husbands',   7, true,  null, null, false, '{love,family}',  '{stuck}',             'A mother''s words, spoken without looking, can''t be taken back.'),
  (20, 'a-city-from-a-forest',     'A City from a Forest',       7, true,  null, null, false, '{money,work}',   '{stuck}',             'Given barren land, the brothers build a city.'),
  (21, 'arjunas-exile',            'Arjuna''s Exile',            8, true,  null, null, false, '{love}',         '{temptation}',        'One broken rule sends Arjuna away for twelve years.'),
  (22, 'subhadra',                 'Subhadra',                   7, true,  null, null, false, '{love,family}',  '{stuck}',             'Krishna helps his friend run away with his own sister.'),
  (23, 'the-burning-of-khandava',  'The Burning of Khandava',    8, true,  null, null, false, '{work}',         '{ego}',               'Arjuna and Krishna face the gods themselves.')
)
insert into public.stories (slug, season_id, episode, sort_order, minutes, has_choice, gita_chapter, gita_verse, free, published, source_ref)
select ep.slug, s.id, ep.episode, ep.episode, ep.minutes, ep.has_choice, ep.gch, ep.gvs, ep.free, true, 'Adi Parva'
from ep, s
on conflict (slug) do nothing;

with ep (slug, title, hook, areas, feelings) as (values
  ('the-river-goddess','The River Goddess','A king marries a mysterious woman on one condition: never question her.','{love,family}','{stuck,grief}'),
  ('the-terrible-vow','The Terrible Vow','A son gives up everything so his father can be happy.','{family,love}','{stuck,ego}'),
  ('amba','Amba','A princess is taken, then rejected, with nowhere left to go.','{love}','{unfair,anger}'),
  ('three-sons','Three Sons','Three brothers are born. Only one can rule.','{family}','{unfair}'),
  ('the-baby-in-the-river','The Baby in the River','A young princess, a boon from the Sun, and a basket on the water.','{family}','{anxious,grief}'),
  ('pandus-curse','Pandu''s Curse','One arrow on a hunt changes a king''s life forever.','{health,family}','{grief,temptation}'),
  ('the-return','The Return','Five boys arrive at a court that doesn''t want them.','{family}','{grief,unfair}'),
  ('poison','Poison','A cousin''s jealousy turns deadly.','{family}','{ego,anger}'),
  ('dronas-grudge','Drona''s Grudge','A broken friendship makes a poor teacher the princes'' guru.','{money,work}','{anger,unfair}'),
  ('the-birds-eye','The Bird''s Eye','A teacher asks his students one question. Only one answers right.','{work}','{anxious}'),
  ('ekalavyas-thumb','Ekalavya''s Thumb','A forest boy teaches himself, and his teacher demands a terrible fee.','{work}','{unfair}'),
  ('the-curse-of-parashurama','The Curse of Parashurama','Karna lies to learn from the greatest teacher alive.','{work}','{anxious}'),
  ('a-crown-from-a-friend','A Crown from a Friend','An unknown archer is mocked for his birth, until a prince stands up.','{work}','{unfair,ego}'),
  ('dronas-fee','Drona''s Fee','The teacher asks his students for one thing: a king, in chains.','{work}','{ego,anger}'),
  ('the-house-of-lac','The House of Lac','A beautiful palace, built to burn.','{family}','{anxious,greed}'),
  ('hidimba','Hidimba','In the forest, Bhima meets a demoness who falls for him.','{love}','{temptation}'),
  ('the-demon-of-ekachakra','The Demon of Ekachakra','A village sends one person a week to a demon. This week, it''s their host.','{family,work}','{anxious}'),
  ('draupadis-swayamvara','Draupadi''s Swayamvara','A princess, a bow no king can string, and a stranger in disguise.','{love}','{ego}'),
  ('one-bride-five-husbands','One Bride, Five Husbands','A mother''s words, spoken without looking, can''t be taken back.','{love,family}','{stuck}'),
  ('a-city-from-a-forest','A City from a Forest','Given barren land, the brothers build a city.','{money,work}','{stuck}'),
  ('arjunas-exile','Arjuna''s Exile','One broken rule sends Arjuna away for twelve years.','{love}','{temptation}'),
  ('subhadra','Subhadra','Krishna helps his friend run away with his own sister.','{love,family}','{stuck}'),
  ('the-burning-of-khandava','The Burning of Khandava','Arjuna and Krishna face the gods themselves.','{work}','{ego}')
),
t as (
  insert into public.story_text (story_id, lang, title, hook, reflection_question)
  select st.id, 'en', ep.title, ep.hook, 'What stayed with you?'
  from ep join public.stories st on st.slug = ep.slug
  on conflict do nothing returning story_id
),
a as (
  insert into public.story_areas (story_id, area)
  select st.id, unnest(ep.areas::text[])::public.area from ep join public.stories st on st.slug = ep.slug
  on conflict do nothing returning story_id
)
insert into public.story_feelings (story_id, feeling)
select st.id, unnest(ep.feelings::text[])::public.feeling from ep join public.stories st on st.slug = ep.slug
on conflict do nothing;

-- Episode 1 and 2: real choices + endings from the scripts
insert into public.story_text (story_id, lang, title, hook, choice_prompt, closing_line, reflection_question)
select id, 'en', 'The River Goddess',
  'A king marries a mysterious woman on one condition: never question her.',
  'You''re Shantanu. She''s walking to the river with your eighth son. What do you do?',
  'Seven times, Ganga said the same words. "This is for your good." It only made sense when the whole story was told.',
  'Is there something in your life that hurt at the time, that you only understood later?'
from public.stories where slug = 'the-river-goddess'
on conflict (story_id, lang) do update set choice_prompt = excluded.choice_prompt,
  closing_line = excluded.closing_line, reflection_question = excluded.reflection_question;

insert into public.story_choices (story_id, lang, position, label, detail, short_answer)
select s.id, 'en', c.pos, c.label, c.detail, c.answer
from public.stories s, (values
  (1, 'Keep your promise', 'You gave your word. Break it, and you lose her forever.', 'He had kept it seven times already. Some promises cost more every time you keep them.'),
  (2, 'Stop her', 'Whatever the cost. This child lives.', 'You''d lose her. But some things matter more than a promise.'),
  (3, 'Ask her why', 'Gently. Not to stop her, just to understand.', 'Even asking would break the promise. He''d been told never to ask who she was.')
) as c(pos, label, detail, answer)
where s.slug = 'the-river-goddess'
on conflict do nothing;

insert into public.story_text (story_id, lang, title, hook, choice_prompt, closing_line, reflection_question)
select id, 'en', 'The Terrible Vow',
  'A son gives up everything so his father can be happy.',
  'You''re Devavrata. The only way your father can have her is if you give up the throne. What do you do?',
  'One promise, made out of love for his father. It gave Shantanu his happiness, and it bound Bhishma for the rest of his life.',
  'Is there a promise you made a long time ago that still decides things for you today?'
from public.stories where slug = 'the-terrible-vow'
on conflict (story_id, lang) do update set choice_prompt = excluded.choice_prompt,
  closing_line = excluded.closing_line, reflection_question = excluded.reflection_question;

insert into public.story_choices (story_id, lang, position, label, detail, short_answer)
select s.id, 'en', c.pos, c.label, c.detail, c.answer
from public.stories s, (values
  (1, 'Give up the throne', 'Your father''s happiness matters more than a crown.', 'That''s what he did. But the fisherman wasn''t finished.'),
  (2, 'Keep it', 'It''s your birthright, and the kingdom needs a ready heir.', 'No one would have blamed him. Shantanu himself refused to ask it of him.'),
  (3, 'Talk to your father', 'Tell him you know, and decide together.', 'His father had already chosen silence. Devavrata chose to act instead.')
) as c(pos, label, detail, answer)
where s.slug = 'the-terrible-vow'
on conflict do nothing;

-- Two sample reels so the feed isn't empty
insert into public.reels (kind, lang, gita_chapter, gita_verse, text, attribution, weight, published)
select 'quote', 'en', 2, 41, 'A focused mind has one aim. An unsteady mind branches out endlessly.', 'Bhagavad Gita 2.41', 2, true
where not exists (select 1 from public.reels where kind = 'quote' and gita_chapter = 2 and gita_verse = 41);
insert into public.reels (kind, lang, story_id, text, weight, published)
select 'clip', 'en', id, 'Seven times, she said: this is for your good.', 1, true
from public.stories where slug = 'the-river-goddess'
  and not exists (select 1 from public.reels r join public.stories s on s.id = r.story_id where s.slug = 'the-river-goddess');

-- Home layout (order and titles live here, not in the app)
insert into public.home_sections (position, kind, config)
select * from (values
  (1, 'hero',        '{}'::jsonb),
  (2, 'continue',    '{}'::jsonb),
  (3, 'areas',       '{}'::jsonb),
  (4, 'feeling_row', '{"feeling":"stuck"}'::jsonb),
  (5, 'feeling_row', '{"feeling":"unfair"}'::jsonb),
  (6, 'feeling_row', '{"feeling":"anxious"}'::jsonb),
  (7, 'season_row',  '{"season":"s1-adi"}'::jsonb),
  (8, 'sage_teaser', '{}'::jsonb)
) v(position, kind, config)
where not exists (select 1 from public.home_sections);

insert into public.home_section_text (section_id, lang, title)
select h.id, t.lang, t.title from public.home_sections h
join (values
  (3, 'en', 'What''s it about'),        (3, 'hi', 'यह किस बारे में है'),
  (4, 'en', 'Feeling stuck'),           (4, 'hi', 'अटके हुए हैं?'),
  (5, 'en', 'Treated unfairly'),        (5, 'hi', 'अन्याय हुआ है?'),
  (6, 'en', 'Anxious about results'),   (6, 'hi', 'नतीजों की चिंता?'),
  (7, 'en', 'Season 1 · The Beginning'),(7, 'hi', 'सीज़न 1 · आरंभ'),
  (8, 'en', 'Ask the Sage'),            (8, 'hi', 'ऋषि से पूछें')
) t(pos, lang, title) on t.pos = h.position
on conflict do nothing;
