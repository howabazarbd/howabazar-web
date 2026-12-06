"use client";

import { useEffect, useState } from "react";
import {
  Star,
  ThumbsUp,
  Camera,
  CheckCircle2,
  MessageCircleQuestion,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import type { FitSummary, ProductQuestion, ProductReview } from "@/core/domain/mall/Review";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";

interface Props {
  productId: string;
  initialReviews: ProductReview[];
}

type RpcResp<T> = { data: T | null; error?: { message: string } | null };

export function ReviewSection({ productId, initialReviews }: Props) {
  const { pick } = useTranslation();
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [fit, setFit] = useState<FitSummary | null>(null);
  const [withPhotosOnly, setWithPhotosOnly] = useState(false);
  const [helpfulMap, setHelpfulMap] = useState<Record<string, { liked: boolean; count: number }>>({});
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [fitChoice, setFitChoice] = useState<"small" | "true" | "large">("true");
  const [comment, setComment] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [askText, setAskText] = useState("");
  const [askOpen, setAskOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("product_fit_summary", { p_product_id: productId }).then(({ data }: RpcResp<unknown>) => {
      if (data && typeof data === "object") setFit(data as FitSummary);
    });
    sb.rpc("product_questions", { p_product_id: productId, p_limit: 20, p_offset: 0 }).then(({ data }: RpcResp<unknown>) => {
      if (Array.isArray(data)) setQuestions(data as ProductQuestion[]);
    });
    const ids = initialReviews.map((r) => r.id);
    if (ids.length > 0) {
      sb.rpc("my_helpful_review_ids", { p_review_ids: ids }).then(({ data }: RpcResp<unknown>) => {
        if (Array.isArray(data)) {
          const likedIds = data.map(String);
          const map: Record<string, { liked: boolean; count: number }> = {};
          initialReviews.forEach((r) => {
            map[r.id] = { liked: likedIds.includes(r.id), count: r.helpfulCount ?? 0 };
          });
          setHelpfulMap(map);
        }
      });
    }
  }, [productId, initialReviews]);

  async function togglePhotosFilter(next: boolean) {
    setWithPhotosOnly(next);
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data } = await sb.rpc("product_reviews_page", {
      p_product_id: productId,
      p_with_photos: next,
      p_offset: 0,
      p_limit: 20,
    });
    if (Array.isArray(data)) {
      setReviews(
        data.map((r: Record<string, unknown>) => ({
          id: String(r.id ?? ""),
          productId: String(r.product_id ?? productId),
          userName: String(r.user_name ?? "Customer"),
          userAvatarUrl: (r.user_avatar_url as string | null) ?? null,
          rating: Number(r.rating ?? 5),
          comment: String(r.comment ?? ""),
          imageUrls: Array.isArray(r.image_urls) ? r.image_urls.map(String) : [],
          fitFeedback: (r.fit_feedback as string | null) ?? null,
          helpfulCount: Number(r.helpful_count ?? 0),
          isVerifiedPurchase: Boolean(r.is_verified_purchase),
          createdAt: (r.created_at as string | null) ?? null,
        }))
      );
    }
  }

  async function handleHelpful(reviewId: string, baseCount: number) {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { data, error } = await sb.rpc("toggle_review_helpful", { p_review_id: reviewId });
    if (error) {
      setMsg(pick("Please sign in to vote helpful", "ভোট দিতে লগইন করুন"));
      return;
    }
    const res = data as { is_helpful: boolean; helpful_count: number };
    setHelpfulMap((prev) => ({
      ...prev,
      [reviewId]: { liked: res.is_helpful, count: res.helpful_count ?? baseCount },
    }));
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    setSubmitting(true);
    setMsg(null);
    try {
      const { data: uData } = await sb.auth.getUser();
      const uid = uData.user?.id;
      if (!uid) {
        setMsg(pick("Please log in to submit a review.", "রিভিউ দিতে লগইন করুন।"));
        setSubmitting(false);
        return;
      }

      const uploadedUrls: string[] = [];
      for (const f of files.slice(0, 3)) {
        const ext = f.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${uid}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await sb.storage
          .from("mall-reviews")
          .upload(path, f, { contentType: f.type || "image/jpeg", upsert: false });
        if (upErr) throw upErr;
        uploadedUrls.push(sb.storage.from("mall-reviews").getPublicUrl(path).data.publicUrl);
      }

      const { data, error } = await sb.rpc("submit_review", {
        p_product_id: productId,
        p_rating: rating,
        p_comment: comment.trim(),
        p_image_urls: uploadedUrls,
        p_fit_feedback: fitChoice,
      });
      if (error) {
        if (error.message.includes("cannot_review_own_product")) {
          setMsg(pick("You cannot review your own store product.", "নিজের দোকানের পণ্যে রিভিউ দেওয়া যাবে না।"));
        } else {
          setMsg(error.message);
        }
        setSubmitting(false);
        return;
      }

      const r = data as Record<string, unknown>;
      const newRev: ProductReview = {
        id: String(r.id ?? Date.now()),
        productId,
        userName: String(r.user_name ?? "Customer"),
        userAvatarUrl: (r.user_avatar_url as string | null) ?? null,
        rating: Number(r.rating ?? rating),
        comment: String(r.comment ?? ""),
        imageUrls: Array.isArray(r.image_urls) ? r.image_urls.map(String) : uploadedUrls,
        fitFeedback: (r.fit_feedback as string | null) ?? fitChoice,
        helpfulCount: 0,
        isVerifiedPurchase: Boolean(r.is_verified_purchase),
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => [newRev, ...prev.filter((x) => x.id !== newRev.id)]);
      setFormOpen(false);
      setComment("");
      setFiles([]);
      setMsg(pick("Thanks for your review!", "আপনার রিভিউয়ের জন্য ধন্যবাদ!"));
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setSubmitting(false);
    }
  }

  async function askQuestion(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabaseBrowserClient();
    if (!sb || askText.trim().length < 5) return;
    const { data, error } = await sb.rpc("ask_product_question", {
      p_product_id: productId,
      p_question: askText.trim(),
    });
    if (error) {
      setMsg(
        error.message.includes("cannot_ask_own_product")
          ? pick("You cannot ask a question on your own product.", "নিজের পণ্যে নিজে প্রশ্ন করা যাবে না।")
          : error.message
      );
      return;
    }
    if (data) setQuestions((prev) => [data as ProductQuestion, ...prev]);
    setAskText("");
    setAskOpen(false);
  }

  async function saveEditQuestion(id: string) {
    const sb = getSupabaseBrowserClient();
    if (!sb || editText.trim().length < 5) return;
    const { error } = await sb.rpc("edit_product_question", { p_question_id: id, p_question: editText.trim() });
    if (!error) {
      setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, question: editText.trim() } : q)));
      setEditId(null);
    }
  }

  async function deleteQuestion(id: string) {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { error } = await sb.rpc("delete_product_question", { p_question_id: id });
    if (!error) setQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  async function answerQuestion(id: string) {
    const sb = getSupabaseBrowserClient();
    if (!sb || !replyText.trim()) return;
    const { error } = await sb.rpc("answer_product_question", { p_question_id: id, p_answer: replyText.trim() });
    if (!error) {
      setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, answer: replyText.trim() } : q)));
      setReplyId(null);
      setReplyText("");
    }
  }

  const totalFit = Math.max(1, fit?.total_fit ?? 0);
  const smallPct = fit && fit.total_fit > 0 ? Math.round((fit.small * 100) / totalFit) : 0;
  const truePct = fit && fit.total_fit > 0 ? Math.round((fit.true_to_size * 100) / totalFit) : 0;
  const largePct = fit && fit.total_fit > 0 ? Math.round((fit.large * 100) / totalFit) : 0;

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white">
          {msg}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => togglePhotosFilter(false)}
              className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                !withPhotosOnly ? "bg-zinc-900 text-white" : "bg-gray-100 text-gray-800"
              }`}
            >
              {pick("All Reviews", "সব রিভিউ")}
            </button>
            <button
              type="button"
              onClick={() => togglePhotosFilter(true)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                withPhotosOnly ? "bg-zinc-900 text-white" : "bg-gray-100 text-gray-800"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              {pick(`With Photos (${fit?.with_photos ?? 0})`, `ছবিসহ (${fit?.with_photos ?? 0})`)}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen((o) => !o)}
            className="rounded-full bg-brand-red px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            {pick("Write a Review", "রিভিউ লিখুন")}
          </button>
        </div>

        {fit && fit.total_fit > 0 && (
          <div className="grid grid-cols-3 gap-4 rounded-lg bg-gray-50 p-3 text-xs">
            {[
              { label: pick("Small", "ছোট"), pct: smallPct },
              { label: pick("True to Size", "একদম ঠিক"), pct: truePct },
              { label: pick("Large", "বড়"), pct: largePct },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="font-semibold text-gray-700">{item.label}</div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-gray-200 overflow-hidden">
                    <div className="h-full bg-zinc-900 rounded-full" style={{ width: `${item.pct}%` }} />
                  </div>
                  <span className="font-bold text-gray-900">{item.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <form onSubmit={submitReview} className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-gray-900">{pick("Write Your Review", "আপনার রিভিউ লিখুন")}</span>
            <button type="button" onClick={() => setFormOpen(false)} className="text-gray-500"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setRating(s)} className="cursor-pointer">
                <Star className={`h-6 w-6 ${s <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-gray-700">{pick("Fit:", "সাইজ ফিট:")}</span>
            {([
              ["small", pick("Small", "ছোট")],
              ["true", pick("True to Size", "ঠিক আছে")],
              ["large", pick("Large", "বড়")],
            ] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFitChoice(k)}
                className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                  fitChoice === k ? "bg-zinc-900 text-white" : "bg-white border text-gray-700"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value.slice(0, 1000))}
            rows={3}
            placeholder={pick("Share quality, size & delivery experience...", "পণ্যের মান, সাইজ ও অভিজ্ঞতা লিখুন...")}
            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-xs"
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-bold text-gray-800 cursor-pointer">
              <Camera className="h-3.5 w-3.5" />
              <span>{pick(`Add Photos (${files.length}/3)`, `ছবি যোগ করুন (${files.length}/3)`)}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const picked = Array.from(e.target.files ?? []).slice(0, 3);
                  setFiles((prev) => [...prev, ...picked].slice(0, 3));
                }}
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="ml-auto rounded-lg bg-brand-red px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              {submitting ? pick("Submitting...", "জমা হচ্ছে...") : pick("Submit Review", "জমা দিন")}
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <p className="text-xs text-gray-500">{pick("No reviews yet.", "এখনো কোনো রিভিউ নেই।")}</p>
      ) : (
        <div className="divide-y divide-gray-200">
          {reviews.map((r) => {
            const hm = helpfulMap[r.id] ?? { liked: false, count: r.helpfulCount ?? 0 };
            return (
              <div key={r.id} className="py-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{r.userName}</span>
                    <span className="text-amber-500">{"★".repeat(r.rating)}</span>
                    {r.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    )}
                  </div>
                  {r.fitFeedback && (
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-[10.5px] font-semibold text-gray-700">
                      {r.fitFeedback === "small" ? "Runs Small" : r.fitFeedback === "large" ? "Runs Large" : "True to Size"}
                    </span>
                  )}
                </div>
                {r.comment && <p className="text-xs text-gray-700 leading-relaxed">{r.comment}</p>}
                {r.imageUrls.length > 0 && (
                  <div className="flex gap-2">
                    {r.imageUrls.slice(0, 3).map((u, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={u}
                        alt=""
                        onClick={() => setPreviewImg(u)}
                        className="h-20 w-20 rounded-md object-cover border cursor-pointer hover:opacity-90"
                      />
                    ))}
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleHelpful(r.id, r.helpfulCount ?? 0)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      hm.liked ? "bg-rose-50 text-brand-red border border-brand-red" : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" />
                    <span>Helpful ({hm.count})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="border-t border-gray-200 pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircleQuestion className="h-4 w-4 text-brand-orange" />
            <h3 className="text-sm font-extrabold text-gray-900">
              {pick(`Questions & Answers (${questions.length})`, `প্রশ্ন ও উত্তর (${questions.length})`)}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setAskOpen((o) => !o)}
            className="rounded-full border border-zinc-900 px-3 py-1 text-xs font-bold text-zinc-900 cursor-pointer"
          >
            {pick("Ask Question", "প্রশ্ন করুন")}
          </button>
        </div>

        {askOpen && (
          <form onSubmit={askQuestion} className="flex gap-2">
            <input
              value={askText}
              onChange={(e) => setAskText(e.target.value.slice(0, 500))}
              placeholder={pick("Ask about size, material or delivery...", "সাইজ বা কাপড় নিয়ে প্রশ্ন লিখুন...")}
              className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
            />
            <button type="submit" className="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white cursor-pointer">
              {pick("Post", "পাঠান")}
            </button>
          </form>
        )}

        <div className="divide-y divide-gray-100">
          {questions.map((q) => (
            <div key={q.id} className="py-2.5 space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded bg-brand-orange px-1.5 py-0.5 text-[10px] font-extrabold text-white">Q</span>
                {editId === q.id ? (
                  <div className="flex flex-1 gap-1.5">
                    <input value={editText} onChange={(e) => setEditText(e.target.value)} className="flex-1 border rounded px-2 py-1 text-xs" />
                    <button type="button" onClick={() => saveEditQuestion(q.id)} className="text-emerald-700 font-bold">Save</button>
                    <button type="button" onClick={() => setEditId(null)} className="text-gray-500">Cancel</button>
                  </div>
                ) : (
                  <>
                    <span className="flex-1 font-semibold text-gray-900">{q.question}</span>
                    {q.is_mine && (
                      <button type="button" onClick={() => { setEditId(q.id); setEditText(q.question); }} className="text-gray-500 hover:text-gray-900">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {q.can_delete && (
                      <button type="button" onClick={() => deleteQuestion(q.id)} className="text-rose-600 hover:text-rose-800">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </>
                )}
              </div>
              {q.answer ? (
                <div className="flex items-start gap-2">
                  <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">A</span>
                  <span className="text-gray-700">{q.answer}</span>
                </div>
              ) : q.can_answer ? (
                replyId === q.id ? (
                  <div className="flex gap-1.5 pl-6">
                    <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write reply..." className="flex-1 border rounded px-2 py-1 text-xs" />
                    <button type="button" onClick={() => answerQuestion(q.id)} className="rounded bg-emerald-600 px-2.5 py-1 text-white font-bold">Send</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setReplyId(q.id)} className="pl-6 font-bold text-brand-red">
                    {pick("Reply ›", "উত্তর দিন ›")}
                  </button>
                )
              ) : (
                <div className="pl-6 text-[11px] text-gray-400">{q.asker_name} • {pick("Waiting for reply", "উত্তরের অপেক্ষায়")}</div>
              )}
            </div>
          ))}
          {questions.length === 0 && (
            <p className="text-xs text-gray-500 py-2">{pick("No questions yet. Ask the seller!", "এখনো কোনো প্রশ্ন নেই।")}</p>
          )}
        </div>
      </div>

      {previewImg && (
        <div onClick={() => setPreviewImg(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewImg} alt="" className="max-h-[85vh] max-w-full rounded-xl" />
        </div>
      )}
    </div>
  );
}