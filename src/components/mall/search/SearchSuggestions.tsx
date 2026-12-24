"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";
import { useTranslation } from "@/core/i18n/useTranslation";

type Suggestion = { labelEn: string; labelBn: string; href: string; kind: "product" | "category" };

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
          labelEn: String(c.name_en || c.name_bn || c.slug),
          labelBn: String(c.name_bn || c.name_en || c.slug),
          href: `/category/${String(c.slug)}`,
          kind: "category" as const,
        })),
        ...((prodRes.data ?? []) as Array<Record<string, unknown>>).map((p) => {
          const t = String(p.title ?? "");
          return { labelEn: t, labelBn: t, href: `/product/${String(p.id)}`, kind: "product" as const };
        }),
      ].filter((s) => s.labelEn || s.labelBn);
      cache.set(q.toLowerCase(), next);
      setItems(next);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, active]);

  return items;
}

export function SuggestionDropdown({ items, onPick }: { items: Suggestion[]; onPick: (s: Suggestion) => void }) {
  const { lang, pick } = useTranslation();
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
          <span className="min-w-0 flex-1 truncate">{lang === "bn" ? s.labelBn : s.labelEn}</span>
          {s.kind === "category" && (
            <span className="shrink-0 text-[11px] font-bold text-gray-400">{pick("Category", "\u0995\u09CD\u09AF\u09BE\u099F\u09BE\u0997\u09B0\u09BF")}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function SearchBoxWithSuggestions({ defaultValue, cat }: { defaultValue: string; cat?: string }) {
  const router = useRouter();
  const { pick } = useTranslation();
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
        placeholder={pick("Search products...", "\u09AA\u09A3\u09CD\u09AF \u0996\u09C1\u0981\u099C\u09C1\u09A8...")}
        aria-label={pick("Search products", "\u09AA\u09A3\u09CD\u09AF \u0996\u09C1\u0981\u099C\u09C1\u09A8")}
        className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
      <button type="submit" className="shrink-0 rounded-lg bg-brand-red px-4 py-2 text-xs font-extrabold text-white cursor-pointer">
        {pick("Search", "\u0996\u09C1\u0981\u099C\u09C1\u09A8")}
      </button>
      {focused && <SuggestionDropdown items={items} onPick={(s) => router.push(s.href)} />}
    </form>
  );
}

export function SearchMobileSummary({ q, count }: { q: string; count: number }) {
  const { pick } = useTranslation();
  return (
    <div className="lg:hidden px-3 pt-3">
      <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 border">
        <div>
          <h1 className="text-sm font-extrabold text-gray-900">
            {q ? `${pick("Search", "\u09B8\u09BE\u09B0\u09CD\u099A")}: "${q}"` : pick("Explore All Products", "\u09B8\u09AC \u09AA\u09A3\u09CD\u09AF \u09A6\u09C7\u0996\u09C1\u09A8")}
          </h1>
          <p className="text-[11px] text-gray-500">
            {count} {pick("items found", "\u099F\u09BF \u09AA\u09A3\u09CD\u09AF \u09AA\u09BE\u0993\u09DF\u09BE \u0997\u09C7\u099B\u09C7")}
          </p>
        </div>
        <Link href="/" className="text-xs font-bold text-brand-red">
          {pick("Home", "\u09B9\u09CB\u09AE")}
        </Link>
      </div>
    </div>
  );
}

export function SearchEmptyState({ q }: { q: string }) {
  const { pick } = useTranslation();
  return (
    <div className="mx-auto max-w-[1100px] px-3 py-10">
      <div className="rounded-xl bg-white border border-gray-200 p-10 text-center">
        <p className="text-base font-extrabold text-gray-900">
          {pick("No products found", "\u0995\u09CB\u09A8\u09CB \u09AA\u09A3\u09CD\u09AF \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF")}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {q
            ? pick(
                `No products matched "${q}". Try another spelling or keyword.`,
                `"${q}" \u09A6\u09BF\u09DF\u09C7 \u0995\u09CB\u09A8\u09CB \u09AA\u09A3\u09CD\u09AF \u09AE\u09C7\u09B2\u09C7\u09A8\u09BF\u0964 \u09AC\u09BE\u09A8\u09BE\u09A8 \u09AC\u09A6\u09B2\u09C7 \u09AC\u09BE \u0985\u09A8\u09CD\u09AF \u09B6\u09AC\u09CD\u09A6\u09C7 \u0986\u09AC\u09BE\u09B0 \u0996\u09C1\u0981\u099C\u09C1\u09A8\u0964`
              )
            : pick(
                "No products are currently listed in this category.",
                "\u098F\u0987 \u0995\u09CD\u09AF\u09BE\u099F\u09BE\u0997\u09B0\u09BF\u09A4\u09C7 \u098F\u0996\u09A8\u09CB \u0995\u09CB\u09A8\u09CB \u09AA\u09A3\u09CD\u09AF \u09A8\u09C7\u0987\u0964"
              )}
        </p>
        <Link href="/category/all" className="mt-4 inline-block rounded-lg bg-brand-red px-6 py-2.5 text-sm font-bold text-white">
          {pick("Browse All Products", "\u09B8\u09AC \u09AA\u09A3\u09CD\u09AF \u09A6\u09C7\u0996\u09C1\u09A8")}
        </Link>
      </div>
    </div>
  );
}