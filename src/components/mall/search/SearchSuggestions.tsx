"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";

type Suggestion = { label: string; href: string; kind: "product" | "category" };

const cache = new Map<string, Suggestion[]>();

export function useSearchSuggestions(query: string, active: boolean) {
  const [items, setItems] = useState<Suggestion[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    const q = sanitizeSearchQuery(query, 60).trim();
    if (!active || q.length < 2) {
      setItems([]);
      return;
    }
    const hit = cache.get(q.toLowerCase());
    if (hit) {
      setItems(hit);
      return;
    }
    const mySeq = ++seq.current;
    const timer = setTimeout(async () => {
      const sb = getSupabaseBrowserClient();
      if (!sb) return;
      const pattern = `%${q.replace(/[%_]/g, "")}%`;
      const [prodRes, catRes] = await Promise.all([
        sb.from("mall_products").select("id, title").eq("active", true).eq("wholesale_only", false).ilike("title", pattern).limit(6),
        sb.from("mall_categories").select("slug, name_en, name_bn").eq("active", true).or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`).limit(4),
      ]).catch(() => [{ data: null }, { data: null }] as const);
      if (seq.current !== mySeq) return;
      const next: Suggestion[] = [
        ...((catRes.data ?? []) as Array<Record<string, unknown>>).map((c) => ({
          label: String(c.name_bn || c.name_en || c.slug),
          href: `/category/${String(c.slug)}`,
          kind: "category" as const,
        })),
        ...((prodRes.data ?? []) as Array<Record<string, unknown>>).map((p) => ({
          label: String(p.title ?? ""),
          href: `/product/${String(p.id)}`,
          kind: "product" as const,
        })),
      ].filter((s) => s.label);
      cache.set(q.toLowerCase(), next);
      setItems(next);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, active]);

  return items;
}

export function SuggestionDropdown({ items, onPick }: { items: Suggestion[]; onPick: (s: Suggestion) => void }) {
  if (items.length === 0) return null;
  return (
    <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
      {items.map((s, i) => (
        <button
          key={`${s.href}-${i}`}
          type="button"
          onMouseDown={(e) => { e.preventDefault(); onPick(s); }}
          className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-50"
        >
          <Search className="h-4 w-4 shrink-0 text-gray-400" />
          <span className="min-w-0 flex-1 truncate">{s.label}</span>
          {s.kind === "category" && <span className="shrink-0 text-[11px] font-bold text-gray-400">Category</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchBoxWithSuggestions({ defaultValue, cat }: { defaultValue: string; cat?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const items = useSearchSuggestions(query, focused);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeSearchQuery(query, 60);
    const params = new URLSearchParams();
    if (clean) params.set("q", clean);
    if (cat) params.set("cat", cat);
    setFocused(false);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={submit} className="relative flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 border">
      <input
        type="search"
        name="q"
        value={query}
        maxLength={60}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder="Search products… / পণ্য খুঁজুন…"
        aria-label="Search products"
        className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
      <button type="submit" className="shrink-0 rounded-lg bg-brand-red px-4 py-2 text-xs font-extrabold text-white">
        Search
      </button>
      {focused && <SuggestionDropdown items={items} onPick={(s) => router.push(s.href)} />}
    </form>
  );
}
