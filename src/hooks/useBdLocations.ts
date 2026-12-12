"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

/**
 * Phase 2 location cascade data: upazilas/unions from Supabase tables
 * bd_upazilas(id, district_slug, name_en, name_bn) and
 * bd_unions(id, upazila_id, name_en, name_bn), public-read RLS.
 *
 * Everything here is best-effort: any failure (tables not created yet,
 * network error, empty result) resolves to status "fallback" so callers
 * keep the free-text area input and checkout never breaks.
 */

export interface BdLocationOption {
  /** Row id as string (bigint-safe for <select> values). */
  id: string;
  nameEn: string;
  nameBn: string | null;
}

export type BdLocationsStatus = "idle" | "loading" | "ready" | "fallback";

export interface BdLocationsResult {
  options: BdLocationOption[];
  status: BdLocationsStatus;
  /** Cache key this result belongs to; lets callers ignore a stale list
   *  for one render after the district/upazila changes. */
  key: string | null;
}

/** "Cox's Bazar" -> "coxs_bazar", "Chapai Nawabganj" -> "chapai_nawabganj". */
export function districtSlug(districtEn?: string | null): string {
  if (!districtEn) return "";
  return districtEn
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const CACHE_PREFIX = "hb_bd_locations_v1:";
const FETCH_TIMEOUT_MS = 8000;

/** In-memory cache, shared across forms for the page session. */
const memoryCache = new Map<string, BdLocationOption[]>();

function readLocalCache(key: string): BdLocationOption[] | null {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const options = parsed.filter(
      (o): o is BdLocationOption =>
        !!o &&
        typeof o === "object" &&
        typeof (o as BdLocationOption).id === "string" &&
        typeof (o as BdLocationOption).nameEn === "string" &&
        (o as BdLocationOption).nameEn.length > 0
    );
    return options.length > 0 ? options : null;
  } catch {
    return null;
  }
}

function writeLocalCache(key: string, options: BdLocationOption[]): void {
  try {
    window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(options));
  } catch {
    // Private mode / quota: memory cache still applies.
  }
}

interface LocationRow {
  id: number | string;
  name_en: string | null;
  name_bn: string | null;
}

function toOptions(rows: unknown): BdLocationOption[] {
  if (!Array.isArray(rows)) return [];
  return (rows as LocationRow[])
    .filter((r) => r && r.id != null && typeof r.name_en === "string" && r.name_en.trim().length > 0)
    .map((r) => ({
      id: String(r.id),
      nameEn: String(r.name_en).trim(),
      nameBn: typeof r.name_bn === "string" && r.name_bn.trim() ? r.name_bn.trim() : null,
    }));
}

/**
 * Fetch + cache one list. Only non-empty successes are cached, so a
 * pre-SQL empty/error response never poisons the cache once the backend
 * tables are seeded.
 */
async function fetchLocations(
  cacheKey: string,
  query: () => PromiseLike<{ data: unknown; error: unknown }>
): Promise<BdLocationOption[] | null> {
  const cached = memoryCache.get(cacheKey) ?? readLocalCache(cacheKey);
  if (cached) {
    memoryCache.set(cacheKey, cached);
    return cached;
  }
  const sb = getSupabaseBrowserClient();
  if (!sb) return null;
  try {
    const result = await Promise.race([
      query(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("bd locations fetch timeout")), FETCH_TIMEOUT_MS)
      ),
    ]);
    if (result.error) return null;
    const options = toOptions(result.data);
    if (options.length === 0) return null;
    memoryCache.set(cacheKey, options);
    writeLocalCache(cacheKey, options);
    return options;
  } catch {
    return null;
  }
}

function useBdLocations(
  cacheKey: string | null,
  query: (() => PromiseLike<{ data: unknown; error: unknown }>) | null
): BdLocationsResult {
  const [result, setResult] = useState<BdLocationsResult>({ options: [], status: "idle", key: null });

  useEffect(() => {
    if (!cacheKey || !query) {
      setResult({ options: [], status: "idle", key: null });
      return;
    }
    let cancelled = false;
    // Serve cache synchronously from the effect (no SSR/hydration mismatch,
    // no free-text flash on repeat opens).
    const cached = memoryCache.get(cacheKey) ?? readLocalCache(cacheKey);
    if (cached) {
      memoryCache.set(cacheKey, cached);
      setResult({ options: cached, status: "ready", key: cacheKey });
      return;
    }
    setResult({ options: [], status: "loading", key: cacheKey });
    fetchLocations(cacheKey, query).then((options) => {
      if (cancelled) return;
      setResult(
        options
          ? { options, status: "ready", key: cacheKey }
          : { options: [], status: "fallback", key: cacheKey }
      );
    });
    return () => {
      cancelled = true;
    };
    // query is recreated per render; cacheKey fully identifies the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  return result;
}

/** Upazilas for a district English name (e.g. "Kushtia", "Cox's Bazar"). */
export function useUpazilas(districtEn?: string | null): BdLocationsResult {
  const slug = districtSlug(districtEn);
  return useBdLocations(slug ? `upazilas:${slug}` : null, () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return Promise.resolve({ data: null, error: new Error("no supabase client") });
    return sb
      .from("bd_upazilas")
      .select("id, name_en, name_bn")
      .eq("district_slug", slug)
      .order("name_en", { ascending: true });
  });
}

/** Unions for a selected upazila id. */
export function useUnions(upazilaId?: string | null): BdLocationsResult {
  return useBdLocations(upazilaId ? `unions:${upazilaId}` : null, () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return Promise.resolve({ data: null, error: new Error("no supabase client") });
    return sb
      .from("bd_unions")
      .select("id, name_en, name_bn")
      .eq("upazila_id", upazilaId)
      .order("name_en", { ascending: true });
  });
}
