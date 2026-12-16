"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
export interface ViewedItem { id: string; title: string; price: number; image?: string | null }
export function RecordViewed({ item }: { item: ViewedItem }) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem("ekanno-recently-viewed");
      const list: ViewedItem[] = raw ? JSON.parse(raw) : [];
      const next = [item, ...list.filter((x) => x.id !== item.id)].slice(0, 20);
      localStorage.setItem("ekanno-recently-viewed", JSON.stringify(next));
    } catch {}
  }, [item.id]);
  return null;
}
export function HistoryRails({ query }: { query?: string }) {
  const [viewed, setViewed] = useState<ViewedItem[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  useEffect(() => {
    try {
      const v = localStorage.getItem("ekanno-recently-viewed");
      if (v) setViewed(JSON.parse(v));
      const h = localStorage.getItem("ekanno-search-history");
      let list: string[] = h ? JSON.parse(h) : [];
      if (query) {
        list = [query, ...list.filter((x) => x.toLowerCase() !== query.toLowerCase())].slice(0, 10);
        localStorage.setItem("ekanno-search-history", JSON.stringify(list));
      }
      setHistory(list);
    } catch {}
  }, [query]);
  if (!viewed.length && !history.length) return null;
  return (
    <div className="px-3 pt-3 lg:mx-auto lg:max-w-[1100px] lg:px-0 space-y-3">
      {history.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-gray-500">Recent searches:</span>
          {history.map((h) => (
            <Link key={h} href={`/search?q=${encodeURIComponent(h)}`} className="rounded-full border bg-white px-3 py-1 text-xs font-semibold">{h}</Link>
          ))}
        </div>
      )}
      {viewed.length > 0 && (
        <div>
          <h2 className="text-sm font-extrabold text-gray-900 mb-2">Recently Viewed</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {viewed.map((v) => (
              <Link key={v.id} href={`/product/${v.id}`} className="w-32 shrink-0 rounded-xl border bg-white p-2">
                {v.image ? <img src={v.image} alt={v.title} className="h-24 w-full rounded-lg object-cover" loading="lazy" /> : null}
                <div className="mt-1 truncate text-xs font-bold">{v.title}</div>
                <div className="text-xs font-black text-[#B12704]">৳{v.price.toLocaleString()}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
