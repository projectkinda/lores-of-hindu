import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Newsreader_400Regular, Newsreader_500Medium } from '@expo-google-fonts/newsreader';
import { NotoSansDevanagari_400Regular, NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari';
import { NotoSerifDevanagari_400Regular, NotoSerifDevanagari_700Bold } from '@expo-google-fonts/noto-serif-devanagari';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MiniPlayer } from '@/components/MiniPlayer';
import { useInProgress } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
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
  // Hold the first render until the saved language is known (max 3s), so Home never flashes EN first.
  const [langReady, setLangReady] = useState(false);
  useEffect(() => { loadLanguage().then(() => setLangReady(true)); }, []);
  // Newsreader_500Medium, NotoSerifDevanagari and the legacy Manrope names are still used by the Reels tab.
  const [loaded] = useFonts({ Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Newsreader_400Regular, Newsreader_500Medium, NotoSansDevanagari_400Regular, NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold, NotoSerifDevanagari_400Regular, NotoSerifDevanagari_700Bold });
  if (!loaded || !langReady) return <View style={{flex:1,backgroundColor:color.bg,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={color.text}/></View>;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="light" translucent />
        <SyncNewUser />
        <View style={{ flex: 1, backgroundColor: color.bg }}>
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: color.bg } }} />
          <MiniPlayer />
        </View>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
