"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, BadgeCheck, ShoppingBag, ChevronUp, ChevronDown, X, Send } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { formatTaka, formatCompactCount } from "@/core/utils/priceFormatter";
import { LazyWebPImage } from "@/components/common/LazyWebPImage";
import { useTranslation } from "@/core/i18n/useTranslation";

interface ReelItem {
  id: string;
  vendor_id: string;
  store_name: string;
  store_logo_url: string | null;
  vendor_verified: boolean;
  product_id: string;
  product_title: string;
  product_image_url: string | null;
  product_price: number;
  product_old_price: number | null;
  media_type: "video" | "image";
  media_url: string;
  thumbnail_url: string | null;
  caption: string;
  hashtags: string[];
  likes_count: number;
  comments_count: number;
  shares_count: number;
  is_liked: boolean;
}

interface ReelComment {
  id: string;
  user_name: string;
  comment: string;
}

export default function TrendingReelsPage() {
  const { pick } = useTranslation();
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [muted, setMuted] = useState(true);
  const [commentReelId, setCommentReelId] = useState<string | null>(null);
  const [comments, setComments] = useState<ReelComment[]>([]);
  const [commentInput, setCommentInput] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const sb = getSupabaseBrowserClient();
      if (!sb) {
        if (alive) setLoading(false);
        return;
      }
      const { data } = await sb.rpc("get_trending_reels", {
        p_cursor_created_at: null,
        p_cursor_id: null,
        p_limit: 20,
      });
      if (alive && Array.isArray(data)) {
        setReels(data as ReelItem[]);
      }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const toggleLike = async (reel: ReelItem) => {
    setReels((prev) =>
      prev.map((r) =>
        r.id === reel.id
          ? { ...r, is_liked: !r.is_liked, likes_count: Math.max(0, r.likes_count + (r.is_liked ? -1 : 1)) }
          : r
      )
    );
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.rpc("toggle_reel_like", { p_reel_id: reel.id });
  };

  const openComments = async (reelId: string) => {
    setCommentReelId(reelId);
    setComments([]);
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data } = await sb
      .from("mall_reel_comments")
      .select("id, user_name, comment")
      .eq("reel_id", reelId)
      .order("created_at", { ascending: false })
      .limit(30);
    if (Array.isArray(data)) setComments(data as ReelComment[]);
  };

  const sendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentReelId || !commentInput.trim()) return;
    const text = commentInput.trim().slice(0, 500);
    setCommentInput("");
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data } = await sb.rpc("add_reel_comment", { p_reel_id: commentReelId, p_comment: text });
    if (data) {
      setComments((prev) => [data as ReelComment, ...prev]);
      setReels((prev) => prev.map((r) => (r.id === commentReelId ? { ...r, comments_count: r.comments_count + 1 } : r)));
    }
  };

  const scrollToIdx = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(reels.length - 1, idx));
    setActiveIdx(clamped);
    el.scrollTo({ top: clamped * el.clientHeight, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100dvh-56px)] items-center justify-center bg-black text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-red border-t-transparent" />
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div className="flex h-[calc(100dvh-56px)] flex-col items-center justify-center bg-zinc-950 p-6 text-center text-white">
        <div className="text-5xl mb-3">🎬</div>
        <h1 className="text-lg font-extrabold">{pick("No Trending Reels Yet", "এখনো কোনো ট্রেন্ডিং ভিডিও নেই")}</h1>
        <p className="mt-1 text-xs text-gray-400 max-w-xs">
          {pick("10-second product reels uploaded by shops will play here.", "দোকানদাররা ১০ সেকেন্ডের রিলস আপলোড করলে এখানে দেখাবে।")}
        </p>
        <Link href="/seller" className="mt-5 rounded-full bg-brand-red px-5 py-2.5 text-xs font-bold text-white">
          {pick("Upload 10s Reel as Vendor", "রিলস আপলোড করুন")}
        </Link>
      </div>
    );
  }

  return (
    <div className="relative bg-black h-[calc(100dvh-60px)] lg:h-[calc(100dvh-104px)] overflow-hidden">
      <div
        ref={containerRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.clientHeight > 0) setActiveIdx(Math.round(el.scrollTop / el.clientHeight));
        }}
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll no-scrollbar"
      >
        {reels.map((reel, idx) => (
          <div key={reel.id} className="relative h-full w-full snap-start flex items-center justify-center bg-black">
            <div className="relative h-full w-full lg:max-w-[440px] lg:rounded-2xl overflow-hidden bg-zinc-900">
              {reel.media_type === "video" ? (
                <video
                  src={reel.media_url}
                  poster={reel.thumbnail_url ?? undefined}
                  autoPlay={idx === activeIdx}
                  loop
                  muted={muted}
                  playsInline
                  onClick={() => setMuted((m) => !m)}
                  className="h-full w-full object-cover cursor-pointer"
                />
              ) : (
                <LazyWebPImage src={reel.media_url} alt={reel.caption || reel.product_title} fill className="object-cover" />
              )}

              {/* Gradient Overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

              {/* Top Mute Button */}
              {reel.media_type === "video" && (
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white"
                >
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
              )}

              {/* Right Action Rail (TikTok Style) */}
              <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4 text-white">
                <button type="button" onClick={() => toggleLike(reel)} className="flex flex-col items-center gap-1">
                  <div className="rounded-full bg-black/40 p-2.5">
                    <Heart className={`h-6 w-6 ${reel.is_liked ? "fill-brand-red text-brand-red" : "text-white"}`} />
                  </div>
                  <span className="text-[11px] font-bold">{formatCompactCount(reel.likes_count)}</span>
                </button>

                <button type="button" onClick={() => openComments(reel.id)} className="flex flex-col items-center gap-1">
                  <div className="rounded-full bg-black/40 p-2.5"><MessageCircle className="h-6 w-6" /></div>
                  <span className="text-[11px] font-bold">{formatCompactCount(reel.comments_count)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigator.share?.({ title: reel.product_title, url: `${window.location.origin}/product/${reel.product_id}` }).catch(() => {})}
                  className="flex flex-col items-center gap-1"
                >
                  <div className="rounded-full bg-black/40 p-2.5"><Share2 className="h-6 w-6" /></div>
                  <span className="text-[11px] font-bold">{formatCompactCount(reel.shares_count)}</span>
                </button>
              </div>

              {/* Bottom Left Store Info + Floating Product Card */}
              <div className="absolute left-3 right-16 bottom-4 text-white space-y-2">
                <Link href={`/shop/${reel.vendor_id}`} className="inline-flex items-center gap-2">
                  <div className="relative h-8 w-8 overflow-hidden rounded-full border border-white bg-gray-800">
                    <LazyWebPImage src={reel.store_logo_url} alt={reel.store_name} fill fallbackEmoji="🏪" className="object-cover" />
                  </div>
                  <span className="text-sm font-extrabold">{reel.store_name}</span>
                  {reel.vendor_verified && <BadgeCheck className="h-4 w-4 text-blue-400" />}
                </Link>

                {reel.caption && <p className="text-xs text-white/90 line-clamp-2">{reel.caption}</p>}

                {/* Floating Product Card */}
                <Link
                  href={`/product/${reel.product_id}`}
                  className="flex items-center gap-2.5 rounded-xl bg-white/95 p-2 text-gray-900 shadow-lg"
                >
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    <LazyWebPImage src={reel.product_image_url} alt={reel.product_title} fill className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold">{reel.product_title}</div>
                    <div className="text-xs font-black text-brand-red">{formatTaka(reel.product_price)}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-brand-red px-2.5 py-1.5 text-[11px] font-extrabold text-white shrink-0">
                    <ShoppingBag className="h-3.5 w-3.5" /> {pick("Shop", "কিনুন")}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Prev/Next Arrows */}
      <div className="hidden lg:flex fixed right-8 top-1/2 -translate-y-1/2 flex-col gap-2">
        <button type="button" onClick={() => scrollToIdx(activeIdx - 1)} className="rounded-full bg-white/20 p-2 text-white hover:bg-white/30">
          <ChevronUp className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => scrollToIdx(activeIdx + 1)} className="rounded-full bg-white/20 p-2 text-white hover:bg-white/30">
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>

      {/* Comments Drawer */}
      {commentReelId && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60">
          <div className="w-full max-w-md rounded-t-2xl bg-white p-4 max-h-[70vh] flex flex-col">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-gray-900">{pick("Comments", "কমেন্টস")}</h3>
              <button type="button" onClick={() => setCommentReelId(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-3">
              {comments.length === 0 ? (
                <p className="text-center text-xs text-gray-400 py-6">{pick("No comments yet", "এখনো কোনো কমেন্ট নেই")}</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="text-xs">
                    <span className="font-bold text-gray-900">{c.user_name}: </span>
                    <span className="text-gray-700">{c.comment}</span>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={sendComment} className="flex gap-2 border-t pt-2">
              <input value={commentInput} onChange={(e) => setCommentInput(e.target.value)} placeholder={pick("Write a comment...", "কমেন্ট লিখুন...")} className="flex-1 rounded-full bg-gray-100 px-3 py-2 text-xs outline-none" />
              <button type="submit" className="rounded-full bg-brand-red p-2 text-white"><Send className="h-4 w-4" /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}