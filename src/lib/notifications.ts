import { Platform } from 'react-native';

/**
 * Asks for the OS notification permission (only prompts if it can still ask).
 * Loaded lazily so expo-notifications stays off the cold-start path.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  const N = await import('expo-notifications');
  // Android 13+ only shows the prompt once the app has a notification channel.
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('default', { name: 'Default', importance: N.AndroidImportance.DEFAULT });
  }
  const current = await N.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await N.requestPermissionsAsync()).granted;
}
