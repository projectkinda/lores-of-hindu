# Dharma Stories

Native Expo/React Native prototype for the Mahabharata + Bhagavad Gita story app.

## Run

```sh
npm install
npm run android
```

The UI uses mock data through `StoryRepository`. Replace the exported implementation in `src/data/mockStoryRepository.ts` when the Supabase repository is ready.

## Checks

```sh
npm run typecheck
npx expo export --platform android
```

The Player, authentication, subscriptions, downloads, notifications, Sage, and Library content are intentionally left as extension points.
