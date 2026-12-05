"use client";

import { useEffect, useState } from "react";
import {
  ThumbsUp,
  Camera,
  X,
  Pencil,
  Trash2,
  CheckCircle2,
  MessageCircleQuestion,
} from "lucide-react";
import type { ProductReview } from "@/core/domain/mall/Review";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";

interface FitSummary {
  small: number;
  true_to_size: number;
  large: number;
  total_fit: number;
  with_photos: number;
}

interface ProductQuestion {
  id: string;
  product_id: string;
  asker_name: string;
  question: string;
  answer: string | null;
  is_mine?: boolean;
  can_delete?: boolean;
  can_answer?: boolean;
  created_at?: string | null;
}

async function compressToWebpBlob(file: File): Promise<Blob> {
  if (typeof window === "undefined") return file;
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("decode_failed"));
      img.src = url;
    });
    const maxDim = 1080;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/webp", 0.78)
    );
    return blob ?? file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ProductEngagementWeb({
  productId,
  initialReviews,
}: {
  productId: string;
  initialReviews: ProductReview[];
}) {
  const { pick } = useTranslation();
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [photosOnly, setPhotosOnly] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [fit, setFit] = useState<FitSummary>({
    small: 0,
    true_to_size: 0,
    large: 0,
    total_fit: 0,
    with_photos: initialReviews.filter((r) => r.imageUrls.length > 0).length,
  });
  const [helpfulIds, setHelpfulIds] = useState<Set<string>>(new Set());

  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [fitChoice, setFitChoice] = useState<"small" | "true" | "large">("true");
  const [files, setFiles] = useState<File[]>([]);
  const [submittingRev, setSubmittingRev] = useState(false);

  // Q&A
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [qText, setQText] = useState("");
  const [asking, setAsking] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyValue, setReplyValue] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("product_fit_summary", { p_product_id: productId }).then(({ data }) => {
      if (data && typeof data === "object") setFit(data as FitSummary);
    });
    sb.rpc("product_questions", { p_product_id: productId, p_limit: 20, p_offset: 0 }).then(({ data }) => {
      if (Array.isArray(data)) setQuestions(data as ProductQuestion[]);
    });
    const ids = initialReviews.map((r) => r.id);
    if (ids.length > 0) {
      sb.rpc("my_helpful_review_ids", { p_review_ids: ids }).then(({ data }) => {
        if (Array.isArray(data)) setHelpfulIds(new Set(data.map(String)));
      });
    }
  }, [productId, initialReviews]);

  async function toggleHelpful(reviewId: string) {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data, error } = await sb.rpc("toggle_review_helpful", { p_review_id: reviewId });
    if (error) {
      setMsg(pick("Please sign in to vote helpful", "ভোট দিতে লগইন করুন"));
      return;
    }
    const res = data as { is_helpful?: boolean; helpful_count?: number } | null;
    if (!res) return;
    setHelpfulIds((prev) => {
      const next = new Set(prev);
      if (res.is_helpful) next.add(reviewId);
      else next.delete(reviewId);
      return next;
    });
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: res.helpful_count ?? r.helpfulCount } : r))
    );
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    setSubmittingRev(true);
    setMsg(null);
    try {
      const { data: userRes } = await sb.auth.getUser();
      if (!userRes.user) {
        setMsg(pick("Please sign in to submit a review", "রিভিউ দিতে লগইন করুন"));
        setSubmittingRev(false);
        return;
      }
      const urls: string[] = [];
      for (const f of files.slice(0, 3)) {
        const blob = await compressToWebpBlob(f);
        const path = `${userRes.user.id}/${crypto.randomUUID()}.webp`;
        const { error: upErr } = await sb.storage
          .from("mall-reviews")
          .upload(path, blob, { contentType: "image/webp" });
        if (upErr) throw upErr;
        urls.push(sb.storage.from("mall-reviews").getPublicUrl(path).data.publicUrl);
      }

      const { data, error } = await sb.rpc("submit_review", {
        p_product_id: productId,
        p_rating: rating,
        p_comment: comment.trim(),
        p_image_urls: urls,
        p_fit_feedback: fitChoice,
      });
      if (error) throw error;
      if (data) {
        const row = data as Record<string, unknown>;
        const newRev: ProductReview = {
          id: String(row.id),
          productId,
          userName: String(row.user_name ?? "Customer"),
          userAvatarUrl: (row.user_avatar_url as string | null) ?? null,
          rating: Number(row.rating ?? rating),
          comment: String(row.comment ?? ""),
          imageUrls: Array.isArray(row.image_urls) ? row.image_urls.map(String) : urls,
          fitFeedback: (row.fit_feedback as ProductReview["fitFeedback"]) ?? fitChoice,
          helpfulCount: Number(row.helpful_count ?? 0),
          isVerifiedPurchase: Boolean(row.is_verified_purchase),
          createdAt: String(row.created_at ?? new Date().toISOString()),
        };
        setReviews((prev) => [newRev, ...prev.filter((x) => x.id !== newRev.id)]);
      }
      setShowReviewForm(false);
      setComment("");
      setFiles([]);
      setMsg(pick("Review posted!", "রিভিউ জমা হয়েছে!"));
    } catch (err: unknown) {
      const text = err instanceof Error ? err.message : "Could not submit review";
      setMsg(
        text.includes("cannot_review_own_product")
          ? pick("You cannot review your own store product", "নিজের দোকানের পণ্যে নিজে রিভিউ দেওয়া যাবে না")
          : text
      );
    } finally {
      setSubmittingRev(false);
    }
  }

  async function askQuestion(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb || qText.trim().length < 5) return;
    setAsking(true);
    setMsg(null);
    const { data, error } = await sb.rpc("ask_product_question", {
      p_product_id: productId,
      p_question: qText.trim(),
    });
    if (error) {
      setMsg(
        error.message.includes("cannot_ask_own_product")
          ? pick("You cannot ask on your own product", "নিজের পণ্যে প্রশ্ন করা যাবে না")
          : error.message
      );
    } else if (data) {
      setQuestions((prev) => [data as ProductQuestion, ...prev]);
      setQText("");
      setMsg(pick("Question posted!", "প্রশ্ন পাঠানো হয়েছে!"));
    }
    setAsking(false);
  }

  async function saveEditQuestion(id: string) {
    const sb = getSupabaseBrowserClient();
    if (!sb || editValue.trim().length < 5) return;
    const { error } = await sb.rpc("edit_product_question", {
      p_question_id: id,
      p_question: editValue.trim(),
    });
    if (!error) {
      setQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, question: editValue.trim() } : q))
      );
      setEditingId(null);
    }
  }

  async function deleteQuestion(id: string) {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { error } = await sb.rpc("delete_product_question", { p_question_id: id });
    if (!error) setQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  async function sendAnswer(id: string) {
    const sb = getSupabaseBrowserClient();
    if (!sb || !replyValue.trim()) return;
    const { error } = await sb.rpc("answer_product_question", {
      p_question_id: id,
      p_answer: replyValue.trim(),
    });
    if (!error) {
      setQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, answer: replyValue.trim() } : q))
      );
      setReplyId(null);
      setReplyValue("");
    }
  }

  const totalFit = Math.max(1, fit.total_fit);
  const smallPct = Math.round((fit.small * 100) / totalFit);
  const truePct = Math.round((fit.true_to_size * 100) / totalFit);
  const largePct = Math.round((fit.large * 100) / totalFit);
  const shownReviews = photosOnly ? reviews.filter((r) => r.imageUrls.length > 0) : reviews;

  return (
    <div className="space-y-4">
      {msg && (
        <div className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white">
          {msg}
        </div>
      )}

      {/* Fit Survey + Photo Filter + Reviews */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-gray-900">
            {pick("Customer Reviews", "ক্রেতাদের রিভিউ")} ({reviews.length})
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPhotosOnly((v) => !v)}
              className={`rounded-full px-3 py-1 text-xs font-bold border cursor-pointer ${
                photosOnly
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-gray-50 text-gray-800 border-gray-200"
              }`}
            >
              📷 {pick(`With Photos (${fit.with_photos})`, `ছবিসহ (${fit.with_photos})`)}
            </button>
            <button
              type="button"
              onClick={() => setShowReviewForm((v) => !v)}
              className="rounded-full bg-brand-red px-3 py-1 text-xs font-bold text-white cursor-pointer"
            >
              {pick("Write Review", "রিভিউ লিখুন")}
            </button>
          </div>
        </div>

        {fit.total_fit > 0 && (
          <div className="grid grid-cols-3 gap-3 border-y border-gray-100 py-2.5 text-xs">
            {[
              [pick("Small", "ছোট"), smallPct],
              [pick("True to Size", "একদম ঠিক"), truePct],
              [pick("Large", "বড়"), largePct],
            ].map(([label, pct]) => (
              <div key={String(label)} className="space-y-1">
                <div className="flex justify-between font-semibold text-gray-700">
                  <span>{label}</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
                  <div className="h-full bg-zinc-900 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {showReviewForm && (
          <form onSubmit={submitReview} className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-3">
            <div className="flex flex-wrap items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="text-xl text-amber-500 cursor-pointer"
                >
                  {n <= rating ? "★" : "☆"}
                </button>
              ))}
              <div className="ml-auto flex gap-1.5 text-xs">
                {(["small", "true", "large"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setFitChoice(k)}
                    className={`rounded-full px-2.5 py-1 font-bold cursor-pointer ${
                      fitChoice === k ? "bg-zinc-900 text-white" : "bg-white border text-gray-700"
                    }`}
                  >
                    {k === "small"
                      ? pick("Small", "ছোট")
                      : k === "large"
                      ? pick("Large", "বড়")
                      : pick("True to Size", "একদম ঠিক")}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={pick("Share your experience...", "আপনার অভিজ্ঞতা লিখুন...")}
              rows={2}
              className="w-full rounded-lg border bg-white p-2 text-xs"
            />

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-1.5 text-xs font-bold cursor-pointer">
                <Camera className="h-3.5 w-3.5" />
                <span>{pick(`Add Photos (${files.length}/3)`, `ছবি দিন (${files.length}/3)`)}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const picked = Array.from(e.target.files ?? []);
                    setFiles((prev) => [...prev, ...picked].slice(0, 3));
                  }}
                />
              </label>

              {files.map((f, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded bg-white border px-2 py-1 text-[11px]"
                >
                  {f.name.slice(0, 12)}
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}

              <button
                type="submit"
                disabled={submittingRev}
                className="ml-auto rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
              >
                {submittingRev ? pick("Submitting...", "জমা হচ্ছে...") : pick("Submit", "জমা দিন")}
              </button>
            </div>
          </form>
        )}

        {/* Reviews List */}
        <div className="divide-y divide-gray-100">
          {shownReviews.map((r) => {
            const isHelpful = helpfulIds.has(r.id);
            return (
              <div key={r.id} className="py-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-900">{r.userName}</span>
                    {r.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        {pick("Verified", "যাচাইকৃত")}
                      </span>
                    )}
                    {r.fitFeedback && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                        {r.fitFeedback === "small"
                          ? pick("Fit: Small", "ফিট: ছোট")
                          : r.fitFeedback === "large"
                          ? pick("Fit: Large", "ফিট: বড়")
                          : pick("Fit: True to Size", "ফিট: একদম ঠিক")}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-amber-500">
                    {"★".repeat(Math.max(1, Math.min(5, r.rating)))}
                  </span>
                </div>

                {r.comment && <p className="text-xs text-gray-700 leading-relaxed">{r.comment}</p>}

                {r.imageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {r.imageUrls.map((url, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className="rounded-lg overflow-hidden border border-gray-200 cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="" className="h-16 w-16 object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-gray-400">
                    {r.createdAt ? r.createdAt.slice(0, 10) : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleHelpful(r.id)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      isHelpful
                        ? "bg-zinc-900 text-white border-zinc-900"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" />
                    <span>
                      {pick("Helpful", "সহায়ক")} ({r.helpfulCount ?? 0})
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
          {shownReviews.length === 0 && (
            <p className="py-4 text-center text-xs text-gray-500">
              {photosOnly
                ? pick("No photo reviews yet.", "এখনো ছবিসহ রিভিউ নেই।")
                : pick("No reviews yet. Be the first to review!", "এখনো রিভিউ নেই। প্রথম রিভিউ দিন!")}
            </p>
          )}
        </div>
      </div>

      {/* Public Q&A Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <MessageCircleQuestion className="h-4 w-4 text-brand-red" />
          <h3 className="text-sm font-extrabold text-gray-900">
            {pick("Questions & Answers", "প্রশ্ন ও উত্তর")} ({questions.length})
          </h3>
        </div>

        <form onSubmit={askQuestion} className="flex gap-2">
          <input
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder={pick("Ask a question about this product...", "পণ্যটি সম্পর্কে প্রশ্ন করুন...")}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={asking || qText.trim().length < 5}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
          >
            {asking ? pick("Sending...", "পাঠানো হচ্ছে...") : pick("Ask", "জিজ্ঞাসা করুন")}
          </button>
        </form>

        <div className="divide-y divide-gray-100">
          {questions.map((q) => (
            <div key={q.id} className="py-3 space-y-2">
              {editingId === q.id ? (
                <div className="flex gap-2">
                  <input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => saveEditQuestion(q.id)}
                    className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white cursor-pointer"
                  >
                    {pick("Save", "সেভ")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg border px-3 py-1 text-xs font-bold cursor-pointer"
                  >
                    {pick("Cancel", "বাতিল")}
                  </button>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-gray-900">Q: {q.question}</p>
                    <p className="text-[11px] text-gray-400">{q.asker_name}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {q.is_mine && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(q.id);
                          setEditValue(q.question);
                        }}
                        className="text-gray-500 hover:text-gray-900 cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {(q.can_delete || q.is_mine) && (
                      <button
                        type="button"
                        onClick={() => deleteQuestion(q.id)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {q.can_answer && !q.answer && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyId(q.id);
                          setReplyValue("");
                        }}
                        className="text-[11px] font-bold text-brand-red cursor-pointer"
                      >
                        {pick("Reply", "উত্তর দিন")}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {q.answer && (
                <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  <span className="font-bold">{pick("Seller:", "সেলার:")} </span>
                  {q.answer}
                </div>
              )}

              {replyId === q.id && (
                <div className="flex gap-2">
                  <input
                    value={replyValue}
                    onChange={(e) => setReplyValue(e.target.value)}
                    placeholder={pick("Write seller reply...", "উত্তর লিখুন...")}
                    className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => sendAnswer(q.id)}
                    className="rounded-lg bg-brand-red px-3 py-1 text-xs font-bold text-white cursor-pointer"
                  >
                    {pick("Send", "পাঠান")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyId(null)}
                    className="rounded-lg border px-3 py-1 text-xs font-bold cursor-pointer"
                  >
                    {pick("Cancel", "বাতিল")}
                  </button>
                </div>
              )}
            </div>
          ))}
          {questions.length === 0 && (
            <p className="py-3 text-center text-xs text-gray-500">
              {pick("No questions yet.", "এখনো কোনো প্রশ্ন নেই।")}
            </p>
          )}
        </div>
      </div>

      {/* Review Photo Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="Review photo"
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}