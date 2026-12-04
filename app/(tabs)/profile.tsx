import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import {
  ArrowUpRight, BookOpen, Envelope, FileText,
  GoogleLogo, ShieldCheck, Trash, User,
} from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_BOTTOM, TAB_BAR_HEIGHT } from '@/components/TabBar';
import { PressableScale } from '@/components/ui/PressableScale';
import { Group, Row } from '@/components/ui/Settings';
import { FEEDBACK_EMAIL, PRIVACY_URL, TERMS_URL } from '@/constants';
import { useCopy, useType, type Copy } from '@/i18n';
import { AuthError, deleteAccount, linkGoogle, signInWithGoogle, signOut, useAuthUser } from '@/lib/auth';
import { type NotifKey, useProfile, useSetNotifPref } from '@/lib/api';
import { ensureNotificationPermission, hasNotificationPermission, registerPushToken, unregisterPushToken } from '@/lib/notifications';
import { color, font, gutter, radius, type } from '@/theme';

const notifRows: { key: NotifKey; label: (c: Copy) => string }[] = [
  { key: 'notif_new_episodes', label: c => c.notifNewEpisodes },
  { key: 'notif_daily_verse', label: c => c.notifDailyVerse },
  { key: 'notif_resume', label: c => c.notifPickUp },
  { key: 'notif_request_ready', label: c => c.notifRequestReady },
];

const ICON = { size: 22, color: color.text } as const;

const pickNotifs = (p?: Partial<Record<NotifKey, boolean>>): Record<NotifKey, boolean> =>
  Object.fromEntries(notifRows.map(({ key }) => [key, !!p?.[key]])) as Record<NotifKey, boolean>;

export default function Profile() {
  const insets = useSafeAreaInsets();
  const c = useCopy();
  const t = useType();

  // Flags live on the profile row, so they survive restarts and follow the account.
  const { data: profile } = useProfile();
  const setPref = useSetNotifPref();
  const [denied, setDenied] = useState(false);
  // Clear the "turn them on in settings" hint once the user comes back having done it.
  useEffect(() => {
    if (!denied) return;
    const sub = AppState.addEventListener('change', st => {
      if (st === 'active') hasNotificationPermission().then(ok => { if (ok) setDenied(false); }).catch(() => {});
    });
    return () => sub.remove();
  }, [denied]);
  const toggle = async (key: NotifKey, on: boolean) => {
    if (on) {
      // Prompts only if the app may still ask; never on opening the screen.
      const granted = await ensureNotificationPermission().catch(() => false);
      setDenied(!granted);
      if (!granted) return; // the switch is controlled by the profile, so it springs back off
    }
    const next = { ...pickNotifs(profile), [key]: on };
    setPref.mutate({ key, on }, {
      onSuccess: () => {
        if (on) registerPushToken().catch(e => console.warn('Push token not registered', e));
        else if (!Object.values(next).some(Boolean)) unregisterPushToken().catch(e => console.warn('Push token not removed', e));
      },
    });
  };

  const [deleting, setDeleting] = useState(false);
  const confirmDelete = () => Alert.alert(c.deleteTitle, c.deleteBody, [
    { text: c.cancel, style: 'cancel' },
    {
      text: c.deleteConfirm, style: 'destructive', onPress: async () => {
        setDeleting(true);
        try { await deleteAccount(); setDenied(false); router.navigate('/'); }
        catch { Alert.alert('', c.deleteError, [{ text: c.ok }]); }
        finally { setDeleting(false); }
      },
    },
  ]);

  const version = Constants.expoConfig?.version ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: gutter, paddingBottom: insets.bottom + TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 32 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[t.largeTitle, { color: color.text, marginBottom: 24 }]} accessibilityRole="header">{c.tabProfile}</Text>

      <Identity />

      <Group
        title={c.notifications}
        footer={denied && (
          <Text style={[type.meta, { color: color.dim }]}>
            {c.notifDeniedHint}{' '}
            <Text accessibilityRole="link" onPress={() => Linking.openSettings()} style={{ color: color.text, textDecorationLine: 'underline' }}>
              {c.openSettings}
            </Text>
          </Text>
        )}
      >
        {notifRows.map(({ key, label }) => {
          const on = !!profile?.[key];
          return (
            <Row
              key={key}
              label={label(c)}
              trailing={
                <Switch
                  accessibilityLabel={label(c)}
                  value={on}
                  onValueChange={v => toggle(key, v)}
                  trackColor={{ false: 'rgba(255,255,255,0.16)', true: color.text }}
                  thumbColor={on ? color.ink : '#d9d4cc'}
                />
              }
            />
          );
        })}
      </Group>

      <Group title={c.about}>
        <Row icon={<BookOpen {...ICON} />} label={c.aboutSources} onPress={() => router.push('/sources')} />
        <Row icon={<Envelope {...ICON} />} label={c.sendFeedback} a11yRole="link" chevron={false}
          trailing={<ArrowUpRight size={16} weight="bold" color={color.faint} />}
          onPress={() => Linking.openURL(`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(c.feedbackSubject)}`).catch(() => {})} />
        <Row icon={<ShieldCheck {...ICON} />} label={c.privacy} a11yRole="link" chevron={false}
          trailing={<ArrowUpRight size={16} weight="bold" color={color.faint} />}
          onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL).catch(() => {})} />
        <Row icon={<FileText {...ICON} />} label={c.terms} a11yRole="link" chevron={false}
          trailing={<ArrowUpRight size={16} weight="bold" color={color.faint} />}
          onPress={() => WebBrowser.openBrowserAsync(TERMS_URL).catch(() => {})} />
      </Group>

      <Group>
        <Row
          icon={<Trash size={22} color={color.danger} />}
          label={c.deleteAccount}
          danger
          chevron={false}
          trailing={deleting ? <ActivityIndicator color={color.danger} /> : undefined}
          onPress={deleting ? undefined : confirmDelete}
        />
      </Group>

      {!!version && <Text style={[type.meta, { color: color.faint, textAlign: 'center', alignSelf: 'stretch' }]}>{c.version(version)}</Text>}
    </ScrollView>
    {/* Rows scroll under the status bar; keep the clock readable. */}
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: 'rgba(11,11,10,0.94)' }} />
    </View>
  );
}

/** Guest: offer to save progress (link Google) or switch to an existing account. Linked: email + sign out. */
function Identity() {
  const c = useCopy();
  const t = useType();
  const user = useAuthUser();
  const [busy, setBusy] = useState<'link' | 'signin' | 'signout' | null>(null);
  const guest = !user || user.is_anonymous;

  const run = async (kind: 'link' | 'signin' | 'signout', action: () => Promise<unknown>) => {
    setBusy(kind);
    try { await action(); }
    catch (e) {
      const taken = e instanceof AuthError ? e.code === 'identity_already_exists' : /already/i.test(String((e as Error)?.message));
      Alert.alert('', taken ? c.googleTaken : c.signInError, [{ text: c.ok }]);
    } finally { setBusy(null); }
  };

  const confirmSignIn = () => Alert.alert(c.haveAccountTitle, c.haveAccountBody, [
    { text: c.cancel, style: 'cancel' },
    { text: c.continue, style: 'destructive', onPress: () => run('signin', signInWithGoogle) },
  ]);

  return (
    <View style={s.card}>
      <View style={s.who}>
        <View style={s.avatar}><User size={24} weight="fill" color={color.text} /></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          {guest ? (
            <>
              <Text style={[t.section, { color: color.text }]}>{c.guest}</Text>
              <Text style={[type.meta, { color: color.dim, marginTop: 2 }]}>{c.guestBody}</Text>
            </>
          ) : (
            <>
              <Text style={[font('600'), { fontSize: 17, color: color.text }]}>{user?.email}</Text>
              <Text style={[type.meta, { color: color.dim, marginTop: 2 }]}>{c.signedInAs}</Text>
            </>
          )}
        </View>
      </View>

      {guest ? (
        <>
          <PressableScale accessibilityRole="button" disabled={!!busy} onPress={() => run('link', linkGoogle)} style={s.primary}>
            {busy === 'link' ? <ActivityIndicator color={color.ink} /> : <GoogleLogo size={20} weight="bold" color={color.ink} />}
            <Text style={[font('700'), { fontSize: 16, color: color.ink, flexShrink: 1, textAlign: 'center' }]}>{c.saveProgress}</Text>
          </PressableScale>
          <Pressable accessibilityRole="button" disabled={!!busy} onPress={confirmSignIn} style={s.link}>
            {busy === 'signin'
              ? <ActivityIndicator color={color.dim} />
              : <Text style={[font('600'), { fontSize: 15, color: color.dim, textAlign: 'center', alignSelf: 'stretch' }]}>{c.haveAccount}</Text>}
          </Pressable>
        </>
      ) : (
        <PressableScale accessibilityRole="button" disabled={!!busy} onPress={() => run('signout', signOut)} style={s.secondary}>
          {busy === 'signout'
            ? <ActivityIndicator color={color.text} />
            : <Text style={[font('600'), { fontSize: 16, color: color.text }]}>{c.signOut}</Text>}
        </PressableScale>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: color.s1, borderRadius: radius.md, padding: 16, gap: 16, marginBottom: 28 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.s2, alignItems: 'center', justifyContent: 'center' },
  primary: { minHeight: 50, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 999, backgroundColor: color.text, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  secondary: { minHeight: 50, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 999, backgroundColor: color.s2, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: -8 },
});
