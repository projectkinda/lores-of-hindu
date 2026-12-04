// Google sign-in returns to dharma-stories://auth-callback. expo-web-browser reads that URL itself,
// so the router only has to land somewhere real instead of an unmatched route.
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  return path.includes('auth-callback') ? '/profile' : path;
}
