import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

// Shown while the app checks AsyncStorage for an existing Supabase session
export default function LoadingScreen(): JSX.Element {
  return (
    <View style={s.container}>
      <Text style={s.logo}>⚡</Text>
      <Text style={s.appName}>Supabase Auth</Text>
      <ActivityIndicator size="large" color="#6366f1" style={s.spinner} />
      <Text style={s.message}>Restoring your session...</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  logo:    { fontSize: 48, marginBottom: 4 },
  appName: { fontSize: 24, fontWeight: '700', color: '#e2e8f0', letterSpacing: 1 },
  spinner: { marginTop: 24 },
  message: { fontSize: 13, color: '#64748b', marginTop: 8 },
});
