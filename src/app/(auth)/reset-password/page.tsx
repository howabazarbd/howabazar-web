"use client";

import Link from "next/link";
import { useState } from "react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function ResetPasswordPage() {
  const { pick } = useTranslation();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setMsg({ text: pick("Passwords do not match.", "দুটি পাসওয়ার্ড মেলেনি।"), ok: false });
      return;
    }
    setBusy(true);
    setMsg(null);
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setMsg({ text: pick("Service unavailable. Please try again later.", "সেবা এখন পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।"), ok: false });
      setBusy(false);
      return;
    }
    const { error } = await sb.auth.updateUser({ password });
    if (error) {
      setMsg({
        text: pick(
          "Could not set a new password. The reset link may have expired — request a new one.",
          "নতুন পাসওয়ার্ড বসানো যায়নি। রিসেট লিংকের মেয়াদ শেষ হয়ে থাকতে পারে — নতুন লিংক নিন।"
        ),
        ok: false,
      });
      setBusy(false);
      return;
    }
    setMsg({ text: pick("Password updated! Redirecting...", "পাসওয়ার্ড বদলানো হয়েছে!"), ok: true });
    window.location.href = "/account";
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center px-3 py-8">
      <Link href="/" className="mb-5 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-red text-sm font-black text-white shadow">HB</span>
        <span className="text-2xl font-black tracking-tight text-gray-900">
          howa<span className="text-[#00453E]">mall</span>
        </span>
      </Link>

      <div className="w-full max-w-[380px] rounded-lg border border-gray-300 bg-white p-6">
        <h1 className="text-[26px] font-normal text-gray-900 mb-3">
          {pick("Set a new password", "নতুন পাসওয়ার্ড বসান")}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1">
              {pick("New password", "নতুন পাসওয়ার্ড")}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={pick("At least 6 characters", "কমপক্ষে ৬ অক্ষর")}
              className="w-full rounded border border-gray-400 px-3 py-2 text-sm outline-none focus:border-[#007185] focus:ring-2 focus:ring-[#007185]/20"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1">
              {pick("Confirm new password", "নতুন পাসওয়ার্ড আবার দিন")}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full rounded border border-gray-400 px-3 py-2 text-sm outline-none focus:border-[#007185] focus:ring-2 focus:ring-[#007185]/20"
            />
          </div>

          {msg && (
            <p className={`rounded p-2.5 text-xs font-semibold ${msg.ok ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-[#CC0C39] border border-red-200"}`}>
              {msg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-[#FFD814] hover:bg-[#F7CA00] border border-[#FCD200] py-2 text-sm font-semibold text-gray-900 shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {busy ? pick("Please wait...", "অপেক্ষা করুন...") : pick("Save new password", "নতুন পাসওয়ার্ড সেভ করুন")}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-600">
          <Link href="/forgot-password" className="font-semibold text-[#007185] hover:underline">
            {pick("Request a new reset link", "নতুন রিসেট লিংক নিন")}
          </Link>
        </p>
      </div>
    </div>
  );
}
