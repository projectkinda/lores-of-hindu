import { Image } from 'expo-image';
import { ComponentProps } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { Story } from '@/data/stories';
import { color } from '@/theme';
import { Scene } from './Scene';

/** Story art: real image when `artUrl` exists, otherwise a generated tonal scene. */
export function Art({ story, sceneIndex, motif, style }: { story?: Story; sceneIndex?: number; motif?: ComponentProps<typeof Scene>['motif']; style?: StyleProp<ViewStyle> }) {
  const idx = sceneIndex ?? (story ? Number(story.id) : 1);
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: color.s1 }, style]}>
      {story?.artUrl
        ? <Image source={{ uri: story.artUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={200} />
        : <Scene index={idx} motif={motif} />}
    </View>
  );
}
