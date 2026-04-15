import { Session } from '@supabase/supabase-js';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// ── Navigation types ─────────────────────────────────────────────────────────
export type RootStackParamList = {
  SignIn:     undefined;
  SignUp:     undefined;
  Dashboard:  undefined;
};

export type SignInScreenNavigationProp  = NativeStackNavigationProp<RootStackParamList, 'SignIn'>;
export type SignUpScreenNavigationProp  = NativeStackNavigationProp<RootStackParamList, 'SignUp'>;

// ── Auth context types ────────────────────────────────────────────────────────
export interface AuthContextType {
  session:  Session | null;
  loading:  boolean;
  signUp:   (credentials: AuthCredentials) => Promise<void>;
  signIn:   (credentials: AuthCredentials) => Promise<void>;
  signOut:  () => Promise<void>;
}

// ── Form types ────────────────────────────────────────────────────────────────
export interface AuthCredentials {
  email:    string;
  password: string;
}

export interface SignUpFormValues extends AuthCredentials {
  confirmPassword: string;
}

export interface SignInFormValues extends AuthCredentials {}
