"use client";

import Link from "next/link";
import { useState } from "react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";

export default function ForgotPasswordPage() {
  const { pick } = useTranslation();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setMsg({ text: pick("Service unavailable. Please try again later.", "সেবা এখন পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।"), ok: false });
      setBusy(false);
      return;
    }
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (error) {
      setMsg({ text: error.message, ok: false });
    } else {
      setMsg({
        text: pick(
          "If an account exists for this email, a password reset link has been sent. Check your inbox.",
          "এই ইমেইলে অ্যাকাউন্ট থাকলে পাসওয়ার্ড রিসেটের লিংক পাঠানো হয়েছে। ইনবক্স দেখুন।"
        ),
        ok: true,
      });
    }
    setBusy(false);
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
        <h1 className="text-[26px] font-normal text-gray-900 mb-2">
          {pick("Forgot password", "পাসওয়ার্ড ভুলে গেছেন")}
        </h1>
        <p className="mb-4 text-xs text-gray-600">
          {pick(
            "Enter your account email and we will send you a link to set a new password.",
            "আপনার অ্যাকাউন্টের ইমেইল দিন, নতুন পাসওয়ার্ড বসানোর লিংক পাঠানো হবে।"
          )}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1">
              {pick("Email", "ইমেইল ঠিকানা")}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            {busy ? pick("Please wait...", "অপেক্ষা করুন...") : pick("Send reset link", "রিসেট লিংক পাঠান")}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-600">
          <Link href="/login" className="font-semibold text-[#007185] hover:underline">
            {pick("Back to sign in", "সাইন ইনে ফিরুন")}
          </Link>
        </p>
      </div>
    </div>
  );
}
