import { mark } from '@/lib/perf';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MiniPlayer } from '@/components/MiniPlayer';
import { useInProgress } from '@/lib/api';
import { ensureHindiFonts } from '@/lib/fonts';
import { persistOptions, queryClient } from '@/lib/queryClient';
import { ensureSession } from '@/lib/supabase';
import { loadLanguage, useAppStore } from '@/store/useAppStore';
import { color } from '@/theme';

/** A user with no unfinished episode is "new": Home shows Start here, no mini player. */
function SyncNewUser() {
  const { data, isSuccess } = useInProgress();
  useEffect(() => { if (isSuccess) useAppStore.setState({ isNewUser: !data }); }, [isSuccess, data]);
  return null;
}

export default function RootLayout() {
  useEffect(() => { ensureSession().catch(() => {}); }, []); // anonymous sign-in on start; API calls retry it
  // Hold the first render until the language saved on this device is read (no network), so Home
  // never flashes EN first. A Hindi start also waits for the Devanagari fonts.
  const [langReady, setLangReady] = useState(false);
  useEffect(() => {
    loadLanguage()
      .then(() => (useAppStore.getState().language === 'हि' ? ensureHindiFonts() : undefined))
      .then(() => { mark('language loaded'); setLangReady(true); });
  }, []);
  const [loaded] = useFonts({ Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Newsreader_400Regular });
  if (loaded) mark('fonts loaded');
  // The saved query cache is restored in parallel with fonts and language; Home then paints from it.
  const [restored, setRestored] = useState(false);
  const onRestored = () => { mark('cache restored'); setRestored(true); };
  const ready = loaded && langReady && restored;
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions} onSuccess={onRestored} onError={onRestored}>
      {!ready
        ? <View style={{flex:1,backgroundColor:color.bg,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={color.text}/></View>
        : <SafeAreaProvider>
            <StatusBar style="light" translucent />
            <SyncNewUser />
            <View style={{ flex: 1, backgroundColor: color.bg }}>
              <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: color.bg } }} />
              <MiniPlayer />
            </View>
          </SafeAreaProvider>}
    </PersistQueryClientProvider>
  );
}
