import { registerRootComponent } from 'expo';
import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { RootStackParamList } from './src/types';
import LoadingScreen   from './src/screens/LoadingScreen';
import SignInScreen    from './src/screens/SignInScreen';
import SignUpScreen    from './src/screens/SignUpScreen';
import DashboardScreen from './src/screens/DashboardScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

// ── Navigation ────────────────────────────────────────────────────────────────
// Uses AuthContext session state to decide which stack to render.
// Unauthenticated users can never navigate to the Dashboard.

function RootNavigator(): JSX.Element {
  const { session, loading } = useAuth();

  // Show loading screen while AsyncStorage session is being restored on launch
  if (loading) return <LoadingScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          // ── Authenticated stack ────────────────────────────────────────────
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
        ) : (
          // ── Unauthenticated stack ──────────────────────────────────────────
          <>
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
function App(): JSX.Element {
  return (
    <AuthProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      <RootNavigator />
    </AuthProvider>
  );
}

registerRootComponent(App);
