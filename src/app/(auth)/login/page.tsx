"use client";

import Link from "next/link";
import { useState } from "react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";
import { ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const { pick } = useTranslation();
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<"google" | "facebook" | null>(null);

  const handleOAuth = async (provider: "google" | "facebook") => {
    setBusy(provider);
    setMsg(null);
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setMsg("Supabase URL/Key missing in .env.local");
      setBusy(null);
      return;
    }
    const nextParam = new URLSearchParams(window.location.search).get("next");
    const next =
      nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
        ? nextParam
        : "/account";
    const { error } = await sb.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setMsg(error.message);
      setBusy(null);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center px-3 py-8">
      <Link href="/" className="mb-5 flex items-center gap-2" aria-label="Ekanno home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ekanno-logo.svg" alt="Ekanno" width={221} height={40} className="h-[40px] w-auto" />
      </Link>

      <div className="w-full max-w-[380px] rounded-lg border border-gray-300 bg-white p-6">
        <h1 className="text-[26px] font-normal text-gray-900 mb-3">
          {pick("Sign in", "সাইন ইন")}
        </h1>

        <p className="mb-4 text-sm text-gray-600">
          {pick(
            "Continue with your Google or Facebook account — no password needed. New here? Your account is created automatically.",
            "আপনার Google বা Facebook অ্যাকাউন্ট দিয়ে এগিয়ে যান — পাসওয়ার্ড লাগবে না। নতুন হলে অ্যাকাউন্ট নিজে থেকেই তৈরি হয়ে যাবে।"
          )}
        </p>

        {msg && (
          <p className="mb-3 rounded p-2.5 text-xs font-semibold bg-red-50 text-[#CC0C39] border border-red-200">
            {msg}
          </p>
        )}

        <button
          type="button"
          onClick={() => handleOAuth("google")}
          disabled={busy !== null}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white py-2 text-xs font-bold text-gray-800 hover:bg-gray-50 disabled:opacity-50"
        >
          <span>G</span>
          <span>
            {busy === "google"
              ? pick("Please wait...", "অপেক্ষা করুন...")
              : pick("Continue with Google", "Google দিয়ে লগইন করুন")}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuth("facebook")}
          disabled={busy !== null}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#1877F2] bg-[#1877F2] py-2 text-xs font-bold text-white hover:bg-[#166FE5] disabled:opacity-50"
        >
          <span aria-hidden="true" className="text-sm font-black leading-none">f</span>
          <span>
            {busy === "facebook"
              ? pick("Please wait...", "অপেক্ষা করুন...")
              : pick("Continue with Facebook", "Facebook দিয়ে লগইন করুন")}
          </span>
        </button>

        <p className="mt-4 flex items-center justify-center gap-1 text-[11px] text-gray-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#007600]" />
          {pick("Protected by HowaBazar Security", "হাওয়াবাজার সিকিউরিটি দ্বারা সুরক্ষিত")}
        </p>
      </div>
    </div>
  );
}
