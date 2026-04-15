import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { SignUpScreenNavigationProp, SignUpFormValues } from '../types';

// ── Zod schema ────────────────────────────────────────────────────────────────
const signUpSchema = z
  .object({
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// ── Error parser ──────────────────────────────────────────────────────────────
const parseSupabaseError = (error: Error): string => {
  const msg = error?.message?.toLowerCase() ?? '';
  if (msg.includes('already registered') || msg.includes('already exists'))
    return 'An account with this email already exists. Try signing in instead.';
  if (msg.includes('weak password') || msg.includes('password'))
    return 'Password is too weak. Use at least 8 characters, one uppercase letter, and one number.';
  if (msg.includes('network') || msg.includes('fetch'))
    return 'Network error. Please check your connection and try again.';
  if (msg.includes('invalid email'))
    return 'Please enter a valid email address.';
  return error?.message ?? 'Sign-up failed. Please try again.';
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  navigation: SignUpScreenNavigationProp;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function SignUpScreen({ navigation }: Props): JSX.Element {
  const { signUp }                    = useAuth();
  const [serverError, setServerError] = useState<string>('');
  const [success,     setSuccess]     = useState<boolean>(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (data: SignUpFormValues): Promise<void> => {
    setServerError('');
    try {
      await signUp({ email: data.email, password: data.password });
      setSuccess(true);
    } catch (error) {
      setServerError(parseSupabaseError(error as Error));
    }
  };

  if (success) {
    return (
      <View style={s.container}>
        <View style={s.successBox}>
          <Text style={s.successIcon}>✅</Text>
          <Text style={s.successTitle}>Account Created!</Text>
          <Text style={s.successMsg}>
            Check your email to confirm your account, then sign in below.
          </Text>
          <TouchableOpacity style={s.btn} onPress={() => navigation.navigate('SignIn')}>
            <Text style={s.btnTxt}>Go to Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

        <View style={s.header}>
          <Text style={s.logo}>⚡</Text>
          <Text style={s.title}>Create Account</Text>
          <Text style={s.subtitle}>Sign up to get started</Text>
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
                placeholder="Min 8 chars, 1 uppercase, 1 number"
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

        {/* Confirm Password */}
        <View style={s.field}>
          <Text style={s.label}>Confirm Password</Text>
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[s.input, errors.confirmPassword && s.inputError]}
                placeholder="Re-enter your password"
                placeholderTextColor="#475569"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.confirmPassword && (
            <Text style={s.fieldError}>{errors.confirmPassword.message}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[s.btn, isSubmitting && s.btnDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={s.btnTxt}>Create Account</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity style={s.link} onPress={() => navigation.navigate('SignIn')}>
          <Text style={s.linkTxt}>
            Already have an account?{' '}
            <Text style={s.linkAccent}>Sign In</Text>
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
  successBox:     { backgroundColor: '#1e293b', borderRadius: 16, padding: 28, alignItems: 'center', margin: 24, borderWidth: 1, borderColor: '#334155' },
  successIcon:    { fontSize: 44, marginBottom: 12 },
  successTitle:   { fontSize: 22, fontWeight: '700', color: '#e2e8f0', marginBottom: 10 },
  successMsg:     { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
});
