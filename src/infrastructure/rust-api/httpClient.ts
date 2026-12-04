import { RUST_API_BASE_URL } from "@/core/config/backend";

export async function rustFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method ?? "GET").toUpperCase();
  const isGet = method === "GET";
  const serverHeaders: Record<string, string> = {};

  if (typeof window === "undefined") {
    const secret = process.env.RUST_INTERNAL_SECRET?.trim();
    if (secret) serverHeaders["x-internal-secret"] = secret;
  }

  const res = await fetch(`${RUST_API_BASE_URL}${path}`, {
    ...init,
    signal: init?.signal ?? AbortSignal.timeout(8000),
    headers: {
      "Content-Type": "application/json",
      ...serverHeaders,
      ...(init?.headers ?? {}),
    },
    ...(isGet ? { next: { revalidate: 30 } } : { cache: "no-store" }),
  });

  if (!res.ok) {
    throw new Error(`Rust API error: ${res.status}`);
  }
  return (await res.json()) as T;
}