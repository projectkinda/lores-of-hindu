import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { ensureSession, supabase } from '@/lib/supabase';

// expo-notifications is loaded lazily so it stays off the cold-start path.
const load = () => import('expo-notifications');

/** The push token registered from this phone, so it can be unregistered later. */
const TOKEN_KEY = 'push-token';

/** Asks for the OS notification permission (only prompts if it can still ask). */
export async function ensureNotificationPermission(): Promise<boolean> {
  const N = await load();
  // Android 13+ only shows the prompt once the app has a notification channel.
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('default', { name: 'Default', importance: N.AndroidImportance.DEFAULT });
  }
  const current = await N.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await N.requestPermissionsAsync()).granted;
}

/** Whether notifications are allowed right now. Never prompts. */
export async function hasNotificationPermission(): Promise<boolean> {
  return (await (await load()).getPermissionsAsync()).granted;
}

/**
 * Gets this phone's Expo push token and registers it for the signed-in user.
 * Needs an EAS project id and, on Android, Firebase (FCM) set up in the native build;
 * without them getExpoPushTokenAsync throws and nothing is registered.
 */
export async function registerPushToken(): Promise<void> {
  const N = await load();
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const { data: token } = await N.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
  await ensureSession();
  const { error } = await supabase.rpc('register_device_token', { p_token: token, p_platform: Platform.OS });
  if (error) throw error;
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

/** Removes this phone's token from the server (all switches off). No-op if none was registered. */
export async function unregisterPushToken(): Promise<void> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (!token) return;
  await ensureSession();
  const { error } = await supabase.rpc('unregister_device_token', { p_token: token });
  if (error) throw error;
  await AsyncStorage.removeItem(TOKEN_KEY);
}

/** Forget the token locally (the server rows go with a deleted account). */
export const forgetPushToken = () => AsyncStorage.removeItem(TOKEN_KEY);
