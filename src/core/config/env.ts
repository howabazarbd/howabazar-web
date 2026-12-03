const clean = (v: string | undefined, fallback = "") =>
  (v ?? fallback).trim().replace(/^["']|["']$/g, "");

export const publicEnv = {
  supabaseUrl: clean(process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabaseAnonKey: clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  siteUrl: clean(process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:3000"),
} as const;