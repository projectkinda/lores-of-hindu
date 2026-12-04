-- Hindi content. Applied to the live project (kathaa) on 2026-12-04 via the dashboard SQL editor.
-- Written by Claude from the English seed. Still needs review by a native Hindi reader,
-- especially the Gita meaning and the Sanskrit-derived names and terms.
-- Safe to re-run: it updates existing hi rows. English text is in the comments for review.
-- NOTE: reels_feed_for uses Hindi reels only if any exist, so adding these 2 makes Hindi
--       users see only these 2 (English has 2 as well). Add more reels in both languages together.

-- Gita 2.41 meaning
-- EN: A focused mind has one aim. An unsteady mind branches out endlessly.
insert into public.gita_meaning (chapter, verse, lang, meaning, reflection_question) values
  (2, 41, 'hi', 'एक एकाग्र मन का लक्ष्य एक होता है। अस्थिर मन अनगिनत दिशाओं में बिखर जाता है।',
   'अभी आपका ध्यान कहाँ बँटा हुआ है?')
on conflict (chapter, verse, lang) do update set meaning = excluded.meaning, reflection_question = excluded.reflection_question;

-- Titles + hooks for all 23 episodes (reflection question is the default one)
with ep (slug, title, hook) as (values
  -- EN: The River Goddess | A king marries a mysterious woman on one condition: never question her.
  ('the-river-goddess', 'नदी की देवी', 'एक राजा एक रहस्यमयी स्त्री से विवाह करता है, एक शर्त पर: वह कभी उससे सवाल नहीं करेगा।'),
  -- EN: The Terrible Vow | A son gives up everything so his father can be happy.
  ('the-terrible-vow', 'भीषण प्रतिज्ञा', 'एक पुत्र अपना सब कुछ त्याग देता है, ताकि उसके पिता सुखी रहें।'),
  -- EN: Amba | A princess is taken, then rejected, with nowhere left to go.
  ('amba', 'अंबा', 'एक राजकुमारी का हरण होता है, फिर उसे ठुकरा दिया जाता है, और जाने को कोई ठौर नहीं बचता।'),
  -- EN: Three Sons | Three brothers are born. Only one can rule.
  ('three-sons', 'तीन पुत्र', 'तीन भाई जन्म लेते हैं। राज सिर्फ़ एक कर सकता है।'),
  -- EN: The Baby in the River | A young princess, a boon from the Sun, and a basket on the water.
  ('the-baby-in-the-river', 'नदी में बालक', 'एक कुँवारी राजकुमारी, सूर्य का वरदान, और पानी पर बहती एक टोकरी।'),
  -- EN: Pandu's Curse | One arrow on a hunt changes a king's life forever.
  ('pandus-curse', 'पांडु का शाप', 'शिकार पर चला एक बाण, और एक राजा का जीवन सदा के लिए बदल जाता है।'),
  -- EN: The Return | Five boys arrive at a court that doesn't want them.
  ('the-return', 'वापसी', 'पाँच बालक एक ऐसे दरबार में लौटते हैं, जो उन्हें अपनाना नहीं चाहता।'),
  -- EN: Poison | A cousin's jealousy turns deadly.
  ('poison', 'विष', 'एक भाई की जलन जानलेवा बन जाती है।'),
  -- EN: Drona's Grudge | A broken friendship makes a poor teacher the princes' guru.
  ('dronas-grudge', 'द्रोण का बैर', 'टूटी हुई मित्रता एक निर्धन ब्राह्मण को राजकुमारों का गुरु बना देती है।'),
  -- EN: The Bird's Eye | A teacher asks his students one question. Only one answers right.
  ('the-birds-eye', 'चिड़िया की आँख', 'गुरु अपने शिष्यों से एक ही सवाल पूछते हैं। सही जवाब सिर्फ़ एक देता है।'),
  -- EN: Ekalavya's Thumb | A forest boy teaches himself, and his teacher demands a terrible fee.
  ('ekalavyas-thumb', 'एकलव्य का अंगूठा', 'जंगल का एक बालक खुद सीखता है, और गुरु उससे एक भयानक दक्षिणा माँगते हैं।'),
  -- EN: The Curse of Parashurama | Karna lies to learn from the greatest teacher alive.
  ('the-curse-of-parashurama', 'परशुराम का शाप', 'कर्ण झूठ बोलता है, ताकि सबसे महान गुरु से सीख सके।'),
  -- EN: A Crown from a Friend | An unknown archer is mocked for his birth, until a prince stands up.
  ('a-crown-from-a-friend', 'मित्र का दिया मुकुट', 'एक अनजान धनुर्धर का जन्म के कारण उपहास होता है, जब तक एक राजकुमार उसके लिए खड़ा नहीं हो जाता।'),
  -- EN: Drona's Fee | The teacher asks his students for one thing: a king, in chains.
  ('dronas-fee', 'द्रोण की गुरुदक्षिणा', 'गुरु अपने शिष्यों से बस एक चीज़ माँगते हैं: एक राजा, बेड़ियों में।'),
  -- EN: The House of Lac | A beautiful palace, built to burn.
  ('the-house-of-lac', 'लाक्षागृह', 'एक सुंदर महल, जो जलाने के लिए ही बना था।'),
  -- EN: Hidimba | In the forest, Bhima meets a demoness who falls for him.
  ('hidimba', 'हिडिंबा', 'जंगल में भीम की भेंट एक राक्षसी से होती है, जो उस पर मोहित हो जाती है।'),
  -- EN: The Demon of Ekachakra | A village sends one person a week to a demon. This week, it's their host.
  ('the-demon-of-ekachakra', 'एकचक्रा का राक्षस', 'एक गाँव हर हफ़्ते राक्षस के पास एक व्यक्ति भेजता है। इस बार बारी उनके मेज़बान की है।'),
  -- EN: Draupadi's Swayamvara | A princess, a bow no king can string, and a stranger in disguise.
  ('draupadis-swayamvara', 'द्रौपदी का स्वयंवर', 'एक राजकुमारी, एक ऐसा धनुष जिस पर कोई राजा प्रत्यंचा नहीं चढ़ा सका, और वेश बदले एक अजनबी।'),
  -- EN: One Bride, Five Husbands | A mother's words, spoken without looking, can't be taken back.
  ('one-bride-five-husbands', 'एक वधू, पाँच पति', 'एक माँ के बिना देखे कहे शब्द, जो वापस नहीं लिए जा सकते।'),
  -- EN: A City from a Forest | Given barren land, the brothers build a city.
  ('a-city-from-a-forest', 'जंगल से बना नगर', 'बंजर ज़मीन मिलती है, और भाई उस पर एक नगर बसा देते हैं।'),
  -- EN: Arjuna's Exile | One broken rule sends Arjuna away for twelve years.
  ('arjunas-exile', 'अर्जुन का वनवास', 'एक नियम टूटता है, और अर्जुन बारह वर्षों के लिए दूर चला जाता है।'),
  -- EN: Subhadra | Krishna helps his friend run away with his own sister.
  ('subhadra', 'सुभद्रा', 'कृष्ण अपने मित्र की मदद करते हैं, अपनी ही बहन को ले जाने में।'),
  -- EN: The Burning of Khandava | Arjuna and Krishna face the gods themselves.
  ('the-burning-of-khandava', 'खांडव दहन', 'अर्जुन और कृष्ण का सामना स्वयं देवताओं से होता है।')
)
insert into public.story_text (story_id, lang, title, hook, reflection_question)
select st.id, 'hi', ep.title, ep.hook, 'आपके मन में क्या रह गया?' from ep join public.stories st on st.slug = ep.slug
on conflict (story_id, lang) do update set title = excluded.title, hook = excluded.hook,
  reflection_question = coalesce(public.story_text.reflection_question, excluded.reflection_question);

-- Episode with a choice: The River Goddess
-- EN prompt:  You're Shantanu. She's walking to the river with your eighth son. What do you do?
-- EN closing: Seven times, Ganga said the same words. "This is for your good." It only made sense when the whole story was told.
-- EN reflect: Is there something in your life that hurt at the time, that you only understood later?
update public.story_text t set choice_prompt = 'आप शांतनु हैं। वह आपके आठवें पुत्र को लेकर नदी की ओर जा रही है। आप क्या करेंगे?',
  closing_line = 'सात बार गंगा ने एक ही बात कही: “यह तुम्हारे भले के लिए है।” इसका अर्थ तभी समझ आया, जब पूरी कथा सुनी गई।',
  reflection_question = 'क्या आपके जीवन में कुछ ऐसा है जो उस समय दुख देता था, और जिसे आप बाद में समझ पाए?'
from public.stories s where s.id = t.story_id and s.slug = 'the-river-goddess' and t.lang = 'hi';
insert into public.story_choices (story_id, lang, position, label, detail, short_answer)
select s.id, 'hi', c.pos, c.label, c.detail, c.answer
from public.stories s, (values
  -- EN: Keep your promise | You gave your word. Break it, and you lose her forever. | He had kept it seven times already. Some promises cost more every time you keep them.
  (1, 'वचन निभाएँ', 'आपने वचन दिया था। उसे तोड़ा तो आप उसे हमेशा के लिए खो देंगे।', 'वे सात बार निभा चुके थे। कुछ वचन हर बार निभाने पर और महँगे पड़ते हैं।'),
  -- EN: Stop her | Whatever the cost. This child lives. | You'd lose her. But some things matter more than a promise.
  (2, 'उसे रोकें', 'चाहे जो कीमत हो। यह बालक जिएगा।', 'आप उसे खो देते। पर कुछ बातें वचन से भी बढ़कर होती हैं।'),
  -- EN: Ask her why | Gently. Not to stop her, just to understand. | Even asking would break the promise. He'd been told never to ask who she was.
  (3, 'उससे कारण पूछें', 'धीरे से। रोकने के लिए नहीं, बस समझने के लिए।', 'पूछना भी वचन तोड़ना होता। उनसे कहा गया था कि वे कभी न पूछें कि वह कौन है।')
) as c(pos, label, detail, answer)
where s.slug = 'the-river-goddess'
on conflict (story_id, lang, position) do update set label = excluded.label, detail = excluded.detail,
  short_answer = excluded.short_answer;

-- Episode with a choice: The Terrible Vow
-- EN prompt:  You're Devavrata. The only way your father can have her is if you give up the throne. What do you do?
-- EN closing: One promise, made out of love for his father. It gave Shantanu his happiness, and it bound Bhishma for the rest of his life.
-- EN reflect: Is there a promise you made a long time ago that still decides things for you today?
update public.story_text t set choice_prompt = 'आप देवव्रत हैं। आपके पिता को वह तभी मिल सकती हैं, जब आप राजगद्दी छोड़ दें। आप क्या करेंगे?',
  closing_line = 'पिता के प्रेम में लिया गया एक वचन। उसने शांतनु को सुख दिया, और भीष्म को जीवन भर के लिए बाँध दिया।',
  reflection_question = 'क्या कोई ऐसा वचन है जो आपने बहुत पहले दिया था, और जो आज भी आपके फ़ैसले तय करता है?'
from public.stories s where s.id = t.story_id and s.slug = 'the-terrible-vow' and t.lang = 'hi';
insert into public.story_choices (story_id, lang, position, label, detail, short_answer)
select s.id, 'hi', c.pos, c.label, c.detail, c.answer
from public.stories s, (values
  -- EN: Give up the throne | Your father's happiness matters more than a crown. | That's what he did. But the fisherman wasn't finished.
  (1, 'राजगद्दी त्याग दें', 'आपके पिता का सुख मुकुट से बढ़कर है।', 'उन्होंने यही किया। पर मछुआरे की माँगें अभी खत्म नहीं हुई थीं।'),
  -- EN: Keep it | It's your birthright, and the kingdom needs a ready heir. | No one would have blamed him. Shantanu himself refused to ask it of him.
  (2, 'राजगद्दी रखें', 'यह आपका जन्मसिद्ध अधिकार है, और राज्य को तैयार उत्तराधिकारी चाहिए।', 'कोई उन्हें दोष नहीं देता। स्वयं शांतनु ने भी उनसे यह माँगने से इनकार कर दिया था।'),
  -- EN: Talk to your father | Tell him you know, and decide together. | His father had already chosen silence. Devavrata chose to act instead.
  (3, 'पिता से बात करें', 'उन्हें बताएँ कि आप सब जानते हैं, और मिलकर तय करें।', 'पिता मौन चुन चुके थे। देवव्रत ने कर्म चुना।')
) as c(pos, label, detail, answer)
where s.slug = 'the-terrible-vow'
on conflict (story_id, lang, position) do update set label = excluded.label, detail = excluded.detail,
  short_answer = excluded.short_answer;

-- Reels (2 samples, matching the English ones)
-- EN: A focused mind has one aim. An unsteady mind branches out endlessly.
insert into public.reels (kind, lang, gita_chapter, gita_verse, text, attribution, weight, published)
select 'quote', 'hi', 2, 41, 'एक एकाग्र मन का लक्ष्य एक होता है। अस्थिर मन अनगिनत दिशाओं में बिखर जाता है।', 'भगवद्गीता 2.41', 2, true
where not exists (select 1 from public.reels where kind = 'quote' and lang = 'hi' and gita_chapter = 2 and gita_verse = 41);
-- EN: Seven times, she said: this is for your good.
insert into public.reels (kind, lang, story_id, text, weight, published)
select 'clip', 'hi', id, 'सात बार उन्होंने कहा: यह तुम्हारे भले के लिए है।', 1, true
from public.stories where slug = 'the-river-goddess'
  and not exists (select 1 from public.reels r join public.stories s on s.id = r.story_id where s.slug = 'the-river-goddess' and r.lang = 'hi');
