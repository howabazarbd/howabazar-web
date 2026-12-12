"use client";

import Link from "next/link";
import { useState } from "react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
import { useTranslation } from "@/core/i18n/useTranslation";
import { ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const { pick } = useTranslation();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setMsg({ text: "Supabase URL/Key missing in .env.local", ok: false });
      setBusy(false);
      return;
    }

    if (mode === "login") {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setMsg({ text: error.message, ok: false });
      } else {
        setMsg({ text: pick("Signed in! Redirecting...", "লগইন সফল!"), ok: true });
        window.location.href = "/account";
      }
    } else {
      const { error } = await sb.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: fullName.trim() } },
      });
      if (error) {
        setMsg({ text: error.message, ok: false });
      } else {
        setMsg({
          text: pick("Account created! Check your email or sign in now.", "অ্যাকাউন্ট তৈরি হয়েছে! এখন লগইন করুন।"),
          ok: true,
        });
        setMode("login");
      }
    }
    setBusy(false);
  };

  const handleGoogle = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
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
          {mode === "login" ? pick("Sign in", "সাইন ইন") : pick("Create account", "অ্যাকাউন্ট তৈরি করুন")}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1">
                {pick("Your name", "আপনার নাম")}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={pick("First and last name", "আপনার পূর্ণ নাম")}
                className="w-full rounded border border-gray-400 px-3 py-2 text-sm outline-none focus:border-[#007185] focus:ring-2 focus:ring-[#007185]/20"
              />
            </div>
          )}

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

          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1">
              {pick("Password", "পাসওয়ার্ড")}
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

          {mode === "login" && (
            <div className="text-right">
              <Link href="/forgot-password" className="text-xs font-semibold text-[#007185] hover:underline">
                {pick("Forgot password?", "পাসওয়ার্ড ভুলে গেছেন?")}
              </Link>
            </div>
          )}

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
            {busy ? pick("Please wait...", "অপেক্ষা করুন...") : mode === "login" ? pick("Sign in", "সাইন ইন করুন") : pick("Create your HowaMall account", "অ্যাকাউন্ট খুলুন")}
          </button>
        </form>

        <div className="my-4 flex items-center gap-2 text-[11px] text-gray-500">
          <span className="h-px flex-1 bg-gray-200" />
          <span>{pick("or", "অথবা")}</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white py-2 text-xs font-bold text-gray-800 hover:bg-gray-50"
        >
          <span>G</span>
          <span>{pick("Continue with Google", "Google দিয়ে লগইন করুন")}</span>
        </button>

        <p className="mt-4 flex items-center justify-center gap-1 text-[11px] text-gray-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#007600]" />
          {pick("Protected by HowaBazar Security", "হাওয়াবাজার সিকিউরিটি দ্বারা সুরক্ষিত")}
        </p>
      </div>

      <div className="mt-5 w-full max-w-[380px]">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
          <span className="h-px flex-1 bg-gray-200" />
          <span>{mode === "login" ? pick("New to HowaMall?", "হাওয়ামলে নতুন?") : pick("Already have an account?", "আগে থেকেই অ্যাকাউন্ট আছে?")}</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>
        <button
          type="button"
          onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMsg(null); }}
          className="w-full rounded-lg border border-gray-300 bg-[#F7F8F8] hover:bg-gray-200 py-2 text-xs font-semibold text-gray-900 shadow-sm"
        >
          {mode === "login" ? pick("Create your HowaMall account", "নতুন অ্যাকাউন্ট তৈরি করুন") : pick("Sign in to your account", "সাইন ইন করুন")}
        </button>
      </div>
    </div>
  );
}