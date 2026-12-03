import { RUST_API_BASE_URL } from "@/core/config/backend";

export async function rustFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${RUST_API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    next: { revalidate: 30 },
  });
  if (!res.ok) {
    throw new Error(`Rust API error: ${res.status}`);
  }
  return (await res.json()) as T;
}