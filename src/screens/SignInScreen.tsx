import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { SignInScreenNavigationProp, SignInFormValues } from '../types';

// ── Zod schema ────────────────────────────────────────────────────────────────
const signInSchema = z.object({
  email:    z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

// ── Error parser ──────────────────────────────────────────────────────────────
const parseSupabaseError = (error: Error): string => {
  const msg = error?.message?.toLowerCase() ?? '';
  if (msg.includes('invalid login') || msg.includes('invalid credentials') || msg.includes('wrong'))
    return 'Incorrect email or password. Please try again.';
  if (msg.includes('email not confirmed'))
    return 'Please confirm your email address before signing in. Check your inbox.';
  if (msg.includes('too many requests') || msg.includes('rate limit'))
    return 'Too many failed attempts. Please wait a moment and try again.';
  if (msg.includes('network') || msg.includes('fetch'))
    return 'Network error. Please check your connection and try again.';
  if (msg.includes('user not found'))
    return 'No account found with this email. Please sign up first.';
  return error?.message ?? 'Sign-in failed. Please try again.';
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  navigation: SignInScreenNavigationProp;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function SignInScreen({ navigation }: Props): JSX.Element {
  const { signIn }                    = useAuth();
  const [serverError, setServerError] = useState<string>('');

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: SignInFormValues): Promise<void> => {
    setServerError('');
    try {
      await signIn({ email: data.email, password: data.password });
      // Navigation handled automatically by AuthContext session change
    } catch (error) {
      setServerError(parseSupabaseError(error as Error));
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

        <View style={s.header}>
          <Text style={s.logo}>⚡</Text>
          <Text style={s.title}>Welcome Back</Text>
          <Text style={s.subtitle}>Sign in to your account</Text>
        </View>

        {serverError ? (
          <View style={s.errorBanner}>
            <Text style={s.errorBannerTxt}>⚠️  {serverError}</Text>
          </View>
        ) : null}

        {/* Email */}
        <View style={s.field}>
          <Text style={s.label}>Email Address</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[s.input, errors.email && s.inputError]}
                placeholder="you@example.com"
                placeholderTextColor="#475569"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.email && <Text style={s.fieldError}>{errors.email.message}</Text>}
        </View>

        {/* Password */}
        <View style={s.field}>
          <Text style={s.label}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[s.input, errors.password && s.inputError]}
                placeholder="Your password"
                placeholderTextColor="#475569"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.password && <Text style={s.fieldError}>{errors.password.message}</Text>}
        </View>

        <TouchableOpacity
          style={[s.btn, isSubmitting && s.btnDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={s.btnTxt}>Sign In</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity style={s.link} onPress={() => navigation.navigate('SignUp')}>
          <Text style={s.linkTxt}>
            Don't have an account?{' '}
            <Text style={s.linkAccent}>Sign Up</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container:      { flexGrow: 1, backgroundColor: '#0f172a', padding: 24, justifyContent: 'center' },
  header:         { alignItems: 'center', marginBottom: 32 },
  logo:           { fontSize: 44, marginBottom: 12 },
  title:          { fontSize: 28, fontWeight: '700', color: '#e2e8f0', marginBottom: 6 },
  subtitle:       { fontSize: 14, color: '#64748b' },
  errorBanner:    { backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 1, borderColor: '#ef4444', borderRadius: 10, padding: 12, marginBottom: 16 },
  errorBannerTxt: { fontSize: 13, color: '#fca5a5', lineHeight: 18 },
  field:          { marginBottom: 16 },
  label:          { fontSize: 13, fontWeight: '600', color: '#94a3b8', marginBottom: 6, letterSpacing: 0.5 },
  input:          { backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155', borderRadius: 12, padding: 14, fontSize: 15, color: '#e2e8f0' },
  inputError:     { borderColor: '#ef4444' },
  fieldError:     { fontSize: 12, color: '#f87171', marginTop: 4 },
  btn:            { backgroundColor: '#6366f1', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 8, minHeight: 52 },
  btnDisabled:    { opacity: 0.6 },
  btnTxt:         { fontWeight: '700', fontSize: 15, color: '#fff' },
  link:           { alignItems: 'center', marginTop: 20 },
  linkTxt:        { fontSize: 14, color: '#64748b' },
  linkAccent:     { color: '#818cf8', fontWeight: '600' },
});
