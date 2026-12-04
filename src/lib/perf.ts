// Cold-start timing marks. Off unless the bundle was built with EXPO_PUBLIC_PERF=1; then each
// first mark logs "[perf] <name> +<ms since JS start> @<epoch ms>" to logcat (tag ReactNativeJS).
const on = process.env.EXPO_PUBLIC_PERF === '1';
const t0 = Date.now();
const seen = new Set<string>();

export function mark(name: string) {
  if (!on || seen.has(name)) return;
  seen.add(name);
  const now = Date.now();
  console.log(`[perf] ${name} +${now - t0}ms @${now}`);
}
mark('js start');
