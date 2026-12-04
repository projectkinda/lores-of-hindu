import * as Haptics from 'expo-haptics';
import { BookmarkSimple } from 'phosphor-react-native';
import { Pressable } from 'react-native';
import { Glass } from '@/components/ui/Glass';
import { useCopy } from '@/i18n';
import { useIsSaved, useToggleSave } from '@/lib/api';
import { color } from '@/theme';

/** Round glass bookmark. Filled when the story is saved; flips at once (optimistic). */
export function SaveButton({ storyId, size = 44, blur = false }: { storyId?: string; size?: number; blur?: boolean }) {
  const c = useCopy();
  const saved = useIsSaved(storyId);
  const toggle = useToggleSave();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={c.save}
      accessibilityState={{ selected: saved, disabled: !storyId }}
      disabled={!storyId}
      hitSlop={4}
      onPress={() => {
        if (!storyId) return;
        Haptics.selectionAsync().catch(() => {});
        toggle.mutate(storyId);
      }}
    >
      <Glass blur={blur} style={{ width: size, height: size, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}>
        <BookmarkSimple size={20} weight={saved ? 'fill' : 'bold'} color={color.text} />
      </Glass>
    </Pressable>
  );
}
