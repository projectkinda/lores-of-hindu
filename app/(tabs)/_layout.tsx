import { Tabs } from 'expo-router';
import { TabBar } from '@/components/TabBar';
import { color } from '@/theme';

export default function TabLayout() {
  return (
    <Tabs tabBar={props => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      {/* Reels is full-bleed: art runs under the floating bar, the reel lays out its own content above it. */}
      <Tabs.Screen name="reels" options={{ title: 'Reels' }} />
      <Tabs.Screen name="library" options={{ title: 'Library' }} />
      <Tabs.Screen name="sage" options={{ title: 'Sage' }} />
    </Tabs>
  );
}
