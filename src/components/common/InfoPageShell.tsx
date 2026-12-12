"use client";
import Link from "next/link";
import { ABOUT_INFO } from "@/core/legal/legalContent";
import { useTranslation } from "@/core/i18n/useTranslation";

export function InfoPageShell({
  titleEn,
  titleBn,
  children,
}: {
  titleEn: string;
  titleBn: string;
  children: React.ReactNode;
}) {
  const { pick } = useTranslation();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h1 className="text-xl font-extrabold text-gray-900">{pick(titleEn, titleBn)}</h1>
          <Link href="/" className="text-xs font-bold text-brand-red hover:underline">
            {pick("Home", "হোম")}
          </Link>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-gray-700">{children}</div>
        <div className="rounded-xl bg-gray-50 p-4 border text-xs text-gray-600 space-y-1">
          <div>
            Email:{" "}
            <a href={`mailto:${ABOUT_INFO.supportEmail}`} className="font-semibold text-brand-red hover:underline">
              {ABOUT_INFO.supportEmail}
            </a>
          </div>
          <div>HQ: {ABOUT_INFO.hqAddress}</div>
        </div>
      </div>
    </div>
  );
}
