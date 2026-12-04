// Every UI string, in English and Hindi. Screens read them with useCopy(), which follows the
// language in useAppStore. Story, reel and section text from the backend is translated server-side.
import type { Area, Feeling } from '@/data/stories';
import { useAppStore, type Language } from '@/store/useAppStore';
import { type, typeHi, type TypeScale } from '@/theme';

const en = {
  // Tab bar
  tabHome: 'Home', tabReels: 'Reels', tabLibrary: 'Library', tabSage: 'Sage', tabProfile: 'Profile', soon: 'Soon',
  sageTabA11y: 'Sage, coming soon',

  // Shared
  listen: 'Listen', free: 'Free', comingSoon: 'Coming soon', save: 'Save', share: 'Share',
  back: 'Back', retry: 'Try again', error: 'The stories could not be loaded.',
  min: (n: number) => `${n} min`,
  minutesA11y: (n: number) => `${n} minutes`,
  ep: (n: number) => `Ep ${n}`,
  episode: (n: number) => `Episode ${n}`,
  gita: (ref: string) => `Gita ${ref}`,
  stories: (n: number) => `${n} ${n === 1 ? 'story' : 'stories'}`,

  // Home
  startHere: (ep: number) => `Start here · Episode ${ep}`,
  featured: (season: string, ep: number) => `Featured · ${season}, Episode ${ep}`,
  heroHookFallback: "For when you're stuck and can't decide. Then, what the Gita says.",
  whatsItAbout: "What's it about",
  feelingRows: { stuck: 'Feeling stuck', unfair: 'Treated unfairly', anxious: 'Anxious about results' } as Partial<Record<Feeling, string>>,
  askSage: 'Ask the Sage',
  sageBody: 'Bring your own question. Get an answer from the texts, with the verse it comes from.',
  notifyMe: 'Notify me', notified: "We'll let you know",
  profile: 'Profile', changeLanguage: 'Change language',
  streak: (n: number) => `${n} day streak`,

  // Reels
  reels: 'Reels', reelsEmpty: 'No reels yet.', reelsEmptyBody: 'New quotes and clips will show up here.',
  clipError: "This clip didn't play",
  listenTo: (title: string) => `Listen to ${title}`,

  // Browse
  browse: 'Browse', itsAbout: "It's about", feelsLike: 'It feels like', allStories: 'All stories',
  nothingYet: 'Nothing yet', clear: 'Clear', stillWriting: 'Still writing this one',
  demandBody: (label: string) => `Stories for ${label.toLowerCase()} are on the way. Tell us you want it and we'll make it sooner.`,
  wantThis: 'I want this', demandNoted: 'Noted. Thank you',

  // Library, story, mini player
  library: 'Library', libraryEmpty: 'Your library is waiting.',
  libraryEmptyBody: 'Save a story or start listening, and it will show up here.',
  continueListening: 'Continue listening', savedNone: 'No saved stories yet.', historyNone: "You haven't listened to anything yet.",
  story: 'Story', playerPlaceholder: 'The listening experience is coming next.',
  timeLeft: (time: string) => `${time} left`,
  continueA11y: (title: string) => `Continue ${title}`,

  // Profile
  guest: 'Guest', guestBody: 'Your progress is saved on this phone only.',
  saveProgress: 'Save your progress', haveAccount: 'I already have an account',
  haveAccountTitle: 'Sign in to your account?',
  haveAccountBody: 'Progress you made as a guest on this phone will be lost.',
  signedInAs: 'Signed in with Google', signOut: 'Sign out',
  continue: 'Continue', cancel: 'Cancel', ok: 'OK',
  signInError: "Couldn't sign in. Please try again.",
  googleTaken: 'That Google account already has its own progress. To use it, tap "I already have an account".',
  saved: 'Saved', history: 'History',
  savedEmpty: 'Nothing saved yet', savedEmptyBody: 'Stories you save will show up here.',
  historyEmpty: 'Nothing here yet', historyEmptyBody: 'Stories you listen to will show up here.',
  finished: 'Finished',
  notifications: 'Notifications',
  notifNewEpisodes: 'New episodes', notifDailyVerse: 'Daily Gita verse',
  notifPickUp: 'Pick up where you left off', notifRequestReady: 'Your requested story is ready',
  notifDeniedHint: 'Notifications are off for this app. Turn them on in your phone settings.',
  openSettings: 'Open settings',
  about: 'About', aboutSources: 'About our sources', sendFeedback: 'Send feedback',
  feedbackSubject: 'Feedback', privacy: 'Privacy policy', terms: 'Terms',
  sourcesBody: [
    'Placeholder. This page will say which editions of the Mahabharata and the Bhagavad Gita our stories are drawn from.',
    'It will also explain how we retell each episode, what we leave out, and how every verse reference is checked against the text.',
  ],
  deleteAccount: 'Delete my account and data', deleteTitle: 'Delete your account?',
  deleteBody: "This removes your account, your listening history and your saved stories. It can't be undone.",
  deleteConfirm: 'Delete', deleteError: "We couldn't delete your account. Please try again later.",
  version: (v: string) => `Version ${v}`,

  areas: { work: 'Work', love: 'Love', family: 'Family', money: 'Money', health: 'Health' } as Record<Area, string>,
  feelings: {
    stuck: 'Stuck', anxious: 'Anxious', unfair: 'Treated unfairly', grief: 'Grief',
    ego: 'Ego & envy', temptation: 'Temptation', anger: 'Anger', greed: 'Greed',
  } as Record<Feeling, string>,
};
export type Copy = typeof en;

const hi: Copy = {
  tabHome: 'होम', tabReels: 'रील्स', tabLibrary: 'संग्रह', tabSage: 'ऋषि', tabProfile: 'प्रोफ़ाइल', soon: 'जल्द',
  sageTabA11y: 'ऋषि, जल्द आ रहा है',

  listen: 'सुनें', free: 'मुफ़्त', comingSoon: 'जल्द आ रहा है', save: 'सहेजें', share: 'शेयर करें',
  back: 'वापस', retry: 'फिर से कोशिश करें', error: 'कहानियाँ लोड नहीं हो पाईं।',
  min: n => `${n} मिनट`,
  minutesA11y: n => `${n} मिनट`,
  ep: n => `भाग ${n}`,
  episode: n => `भाग ${n}`,
  gita: ref => `गीता ${ref}`,
  stories: n => `${n} ${n === 1 ? 'कहानी' : 'कहानियाँ'}`,

  startHere: ep => `यहाँ से शुरू करें · भाग ${ep}`,
  featured: (season, ep) => `ख़ास · ${season}, भाग ${ep}`,
  heroHookFallback: 'जब मन उलझा हो और फ़ैसला न हो पाए। फिर सुनें, गीता क्या कहती है।',
  whatsItAbout: 'यह किस बारे में है',
  feelingRows: { stuck: 'अटके हुए हैं?', unfair: 'अन्याय हुआ है?', anxious: 'नतीजों की चिंता?' },
  askSage: 'ऋषि से पूछें',
  sageBody: 'अपना सवाल पूछें। जवाब ग्रंथों से मिलेगा, उसी श्लोक के साथ जहाँ से वह आया है।',
  notifyMe: 'मुझे बताएँ', notified: 'हम आपको बताएँगे',
  profile: 'प्रोफ़ाइल', changeLanguage: 'भाषा बदलें',
  streak: n => `लगातार ${n} दिन`,

  reels: 'रील्स', reelsEmpty: 'अभी कोई रील नहीं है।', reelsEmptyBody: 'नए वचन और क्लिप यहाँ दिखेंगे।',
  clipError: 'यह क्लिप नहीं चल पाई',
  listenTo: title => `${title} सुनें`,

  browse: 'खोजें', itsAbout: 'यह किस बारे में है', feelsLike: 'मन कैसा है', allStories: 'सभी कहानियाँ',
  nothingYet: 'अभी कुछ नहीं', clear: 'हटाएँ', stillWriting: 'ये कहानियाँ अभी लिखी जा रही हैं',
  demandBody: label => `${label} पर कहानियाँ आ रही हैं। हमें बताएँ कि आपको चाहिए, हम इन्हें जल्दी लाएँगे।`,
  wantThis: 'मुझे यह चाहिए', demandNoted: 'नोट कर लिया। धन्यवाद',

  library: 'संग्रह', libraryEmpty: 'आपका संग्रह अभी खाली है।',
  libraryEmptyBody: 'कोई कहानी सहेजें या सुनना शुरू करें, वह यहाँ दिखेगी।',
  continueListening: 'सुनना जारी रखें', savedNone: 'अभी कोई सहेजी कहानी नहीं है।', historyNone: 'आपने अभी कुछ नहीं सुना है।',
  story: 'कहानी', playerPlaceholder: 'सुनने की सुविधा जल्द आ रही है।',
  timeLeft: time => `${time} बाकी`,
  continueA11y: title => `${title} जारी रखें`,

  guest: 'मेहमान', guestBody: 'आपकी प्रगति सिर्फ़ इसी फ़ोन पर सहेजी है।',
  saveProgress: 'अपनी प्रगति सहेजें', haveAccount: 'मेरा खाता पहले से है',
  haveAccountTitle: 'अपने खाते में साइन इन करें?',
  haveAccountBody: 'इस फ़ोन पर मेहमान के तौर पर की गई प्रगति मिट जाएगी।',
  signedInAs: 'Google से साइन इन', signOut: 'साइन आउट',
  continue: 'आगे बढ़ें', cancel: 'रद्द करें', ok: 'ठीक है',
  signInError: 'साइन इन नहीं हो पाया। फिर से कोशिश करें।',
  googleTaken: 'इस Google खाते की अपनी प्रगति पहले से है। उसे इस्तेमाल करने के लिए "मेरा खाता पहले से है" चुनें।',
  saved: 'सहेजी हुई', history: 'इतिहास',
  savedEmpty: 'अभी कुछ सहेजा नहीं है', savedEmptyBody: 'जो कहानियाँ आप सहेजेंगे, वे यहाँ दिखेंगी।',
  historyEmpty: 'अभी यहाँ कुछ नहीं है', historyEmptyBody: 'जो कहानियाँ आप सुनेंगे, वे यहाँ दिखेंगी।',
  finished: 'पूरी सुनी',
  notifications: 'सूचनाएँ',
  notifNewEpisodes: 'नए भाग', notifDailyVerse: 'रोज़ एक गीता श्लोक',
  notifPickUp: 'जहाँ छोड़ा था, वहीं से सुनें', notifRequestReady: 'आपकी माँगी कहानी तैयार है',
  notifDeniedHint: 'इस ऐप की सूचनाएँ बंद हैं। इन्हें फ़ोन की सेटिंग में चालू करें।',
  openSettings: 'सेटिंग खोलें',
  about: 'जानकारी', aboutSources: 'हमारे स्रोतों के बारे में', sendFeedback: 'सुझाव भेजें',
  feedbackSubject: 'सुझाव', privacy: 'प्राइवेसी पॉलिसी', terms: 'नियम और शर्तें',
  sourcesBody: [
    'यह अस्थायी पाठ है। यहाँ बताया जाएगा कि हमारी कहानियाँ महाभारत और भगवद्गीता के किन संस्करणों से ली गई हैं।',
    'यह भी कि हम हर भाग को कैसे दोबारा कहते हैं, क्या छोड़ते हैं, और हर श्लोक का संदर्भ मूल पाठ से कैसे जाँचा जाता है।',
  ],
  deleteAccount: 'मेरा खाता और डेटा मिटाएँ', deleteTitle: 'अपना खाता मिटाएँ?',
  deleteBody: 'इससे आपका खाता, सुनने का इतिहास और सहेजी कहानियाँ हट जाएँगी। यह वापस नहीं हो सकता।',
  deleteConfirm: 'मिटाएँ', deleteError: 'आपका खाता नहीं मिट पाया। थोड़ी देर बाद फिर कोशिश करें।',
  version: v => `संस्करण ${v}`,

  areas: { work: 'काम', love: 'प्रेम', family: 'परिवार', money: 'पैसा', health: 'सेहत' },
  feelings: {
    stuck: 'अटके हुए', anxious: 'चिंता', unfair: 'अन्याय', grief: 'दुख',
    ego: 'अहंकार और जलन', temptation: 'प्रलोभन', anger: 'गुस्सा', greed: 'लालच',
  },
};

export const strings: Record<Language, Copy> = { EN: en, 'हि': hi };

/** UI strings for the current language. */
export function useCopy(): Copy {
  return strings[useAppStore(s => s.language)];
}

/** Title styles for the current language (English is the plain `type` scale). */
export function useType(): TypeScale {
  return useAppStore(s => s.language) === 'हि' ? typeHi : type;
}

/** Stable key order for chips and rows (same in every language). */
export const areaKeys = Object.keys(en.areas) as Area[];
export const feelingKeys = Object.keys(en.feelings) as Feeling[];
