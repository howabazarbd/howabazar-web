export type BackendDriver = "supabase" | "rust";

export const BACKEND_DRIVER: BackendDriver =
  process.env.NEXT_PUBLIC_BACKEND_DRIVER === "rust" ? "rust" : "supabase";

export const RUST_API_BASE_URL =
  process.env.RUST_API_BASE_URL ?? "https://api.howabazar.com";