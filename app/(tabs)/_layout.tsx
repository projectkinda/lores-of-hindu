import { Tabs } from 'expo-router';
import { TabBar } from '@/components/TabBar';
import { useCopy } from '@/i18n';
import { color } from '@/theme';

export default function TabLayout() {
  const c = useCopy();
  return (
    <Tabs tabBar={props => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}>
      <Tabs.Screen name="index" options={{ title: c.tabHome }} />
      {/* Reels is full-bleed: art runs under the floating bar, the reel lays out its own content above it. */}
      <Tabs.Screen name="reels" options={{ title: c.tabReels }} />
      <Tabs.Screen name="library" options={{ title: c.tabLibrary }} />
      <Tabs.Screen name="sage" options={{ title: c.tabSage }} />
      <Tabs.Screen name="profile" options={{ title: c.tabProfile }} />
    </Tabs>
  );
}
