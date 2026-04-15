import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

// ── Protected Dashboard Screen ───────────────────────────────────────────────
// Only reachable when a valid Supabase session exists.
// Unauthenticated users are redirected to Sign In by App.tsx navigation logic.

export default function DashboardScreen(): JSX.Element {
  const { session, signOut }          = useAuth();
  const [signingOut, setSigningOut]   = useState<boolean>(false);

  const handleSignOut = (): void => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async (): Promise<void> => {
            setSigningOut(true);
            try {
              await signOut();
              // AuthContext session change triggers navigation back to Sign In
            } catch (error) {
              Alert.alert('Error', (error as Error).message ?? 'Sign-out failed. Please try again.');
              setSigningOut(false);
            }
          },
        },
      ]
    );
  };

  const userEmail: string  = session?.user?.email ?? 'Unknown user';
  const accessToken: string = session?.access_token ?? '';

  return (
    <View style={s.container}>

      <View style={s.welcomeCard}>
        <Text style={s.welcomeIcon}>🔐</Text>
        <Text style={s.welcomeTitle}>You're signed in!</Text>
        <Text style={s.welcomeSubtitle}>Protected area — authenticated users only</Text>

        <View style={s.divider} />

        <Text style={s.emailLabel}>Signed in as</Text>
        <Text style={s.emailValue}>{userEmail}</Text>

        <View style={s.divider} />

        <Text style={s.sessionLabel}>Session Token (preview)</Text>
        <Text style={s.sessionValue} numberOfLines={1}>
          {accessToken.slice(0, 24)}...
        </Text>
      </View>

      <View style={s.protectedBadge}>
        <Text style={s.protectedText}>✅  This screen is protected</Text>
        <Text style={s.protectedSub}>
          Unauthenticated users are automatically redirected to Sign In
        </Text>
      </View>

      <TouchableOpacity
        style={[s.signOutBtn, signingOut && s.signOutBtnDisabled]}
        onPress={handleSignOut}
        disabled={signingOut}
      >
        {signingOut
          ? <ActivityIndicator color="#fff" />
          : <Text style={s.signOutTxt}>Sign Out</Text>
        }
      </TouchableOpacity>

    </View>
  );
}

const s = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#0f172a', padding: 24, justifyContent: 'center' },
  welcomeCard:        { backgroundColor: '#1e293b', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#334155', marginBottom: 16 },
  welcomeIcon:        { fontSize: 44, textAlign: 'center', marginBottom: 12 },
  welcomeTitle:       { fontSize: 22, fontWeight: '700', color: '#e2e8f0', textAlign: 'center', marginBottom: 6 },
  welcomeSubtitle:    { fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 16 },
  divider:            { height: 1, backgroundColor: '#334155', marginVertical: 14 },
  emailLabel:         { fontSize: 11, fontWeight: '600', color: '#64748b', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  emailValue:         { fontSize: 15, color: '#818cf8', fontWeight: '600' },
  sessionLabel:       { fontSize: 11, fontWeight: '600', color: '#64748b', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  sessionValue:       { fontSize: 12, color: '#475569' },
  protectedBadge:     { backgroundColor: 'rgba(99,102,241,0.1)', borderWidth: 1, borderColor: 'rgba(99,102,241,0.3)', borderRadius: 12, padding: 14, marginBottom: 24 },
  protectedText:      { fontSize: 14, fontWeight: '600', color: '#818cf8', marginBottom: 4 },
  protectedSub:       { fontSize: 12, color: '#475569', lineHeight: 16 },
  signOutBtn:         { backgroundColor: '#ef4444', borderRadius: 12, padding: 15, alignItems: 'center', minHeight: 52 },
  signOutBtnDisabled: { opacity: 0.6 },
  signOutTxt:         { fontWeight: '700', fontSize: 15, color: '#fff' },
});
