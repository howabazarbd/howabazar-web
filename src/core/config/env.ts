const clean = (v: string | undefined, fallback = "") =>
  (v ?? fallback).trim().replace(/^["']|["']$/g, "");

export const publicEnv = {
  supabaseUrl: clean(process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabaseAnonKey: clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  siteUrl: clean(process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:3000"),
  firebaseApiKey: clean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  firebaseAuthDomain: clean(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN),
  firebaseProjectId: clean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  firebaseMessagingSenderId: clean(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
  firebaseAppId: clean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
  firebaseVapidKey: clean(process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY),
} as const;