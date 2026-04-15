# Supabase Auth App

A React Native / Expo application with full Supabase authentication written in **TypeScript**.
Implements sign-up, sign-in, sign-out, protected navigation, session persistence,
and client-side form validation using React Hook Form and Zod.

**Student:** Adel Tammam | **ID:** #000415456 | **Team:** Team Solo

---

## Tech Stack

| Package | Purpose |
|---|---|
| Expo 51 + React Native 0.74 | Mobile app framework |
| TypeScript 5.3 | Strongly typed JavaScript |
| @supabase/supabase-js | Backend auth service |
| react-hook-form | Form state management |
| zod + @hookform/resolvers | Schema-based validation |
| @react-native-async-storage | Session persistence across launches |
| react-native-url-polyfill | Required URL polyfill for Supabase in React Native |
| @react-navigation/native-stack | Protected navigation routing |

---

## Supabase Project Setup

1. Go to [https://supabase.com](https://supabase.com) and create a free account
2. Click **New Project** — give it a name, set a database password, choose a region
3. Wait for the project to finish provisioning (~2 minutes)
4. Go to **Project Settings → API**
5. Copy your **Project URL** and **anon / public key**

---

## Environment Variables Setup

Create a `.env` file in the project root (this file is in `.gitignore` and will NOT be committed):

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> ⚠️ **Never commit your `.env` file to GitHub.**

---

## Installation & Running

```bash
npm install
adb reverse tcp:8081 tcp:8081
npx expo start --clear
# Press 'a' to open on Android emulator
```

---

## Project Structure

```
supabase-auth-app/
├── App.tsx                        # Root — navigation + providers
├── src/
│   ├── types/
│   │   └── index.ts               # TypeScript interfaces & navigation types
│   ├── lib/
│   │   └── supabase.ts            # Supabase client (reads from .env)
│   ├── context/
│   │   └── AuthContext.tsx        # Session state, signUp, signIn, signOut
│   └── screens/
│       ├── LoadingScreen.tsx      # Splash while session restores
│       ├── SignInScreen.tsx       # RHF + Zod sign in form
│       ├── SignUpScreen.tsx       # RHF + Zod sign up form
│       └── DashboardScreen.tsx    # Protected screen with sign out
├── .env.example                   # Template for environment variables
├── .gitignore                     # Excludes .env and node_modules
├── tsconfig.json                  # TypeScript configuration
└── package.json
```

---

## Authentication Flow

```
App Launch
    │
    ▼
LoadingScreen (checks AsyncStorage for existing session)
    │
    ├─── Session found ──────► Dashboard (protected)
    │                               └── Sign Out ──► Sign In
    │
    └─── No session ────────► Sign In
                                    └── Link ──────► Sign Up
                                                        └── Success ──► Sign In
```
