"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

interface MyReview { id: string; product_id: string; product_title: string; rating: number; comment: string; created_at: string }

export default function MyReviewsPage() {
  const [items, setItems] = useState<MyReview[]>([]);
  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("my_reviews").then(({ data }) => { if (Array.isArray(data)) setItems(data as MyReview[]); });
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-4 space-y-3">
      <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 border">
        <Link href="/account" className="p-1 rounded hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="text-lg font-extrabold text-gray-900">My Reviews</h1>
      </div>
      {items.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500 border">You haven&apos;t submitted any reviews yet.</div>
      ) : (
        items.map((r) => (
          <Link key={r.id} href={`/product/${r.product_id}`} className="block rounded-xl bg-white p-4 border">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-gray-900">{r.product_title}</span>
              <span className="text-amber-500">{"★".repeat(r.rating)}</span>
            </div>
            {r.comment && <p className="mt-1 text-xs text-gray-600">{r.comment}</p>}
          </Link>
        ))
      )}
    </div>
  );
}