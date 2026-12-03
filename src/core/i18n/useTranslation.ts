"use client";

import { useAppPrefsStore } from "@/state/useAppPrefsStore";
import { localizeSlugOrLabel, translateKey, type AppLang } from "./dictionary";

export function useTranslation() {
  const lang = useAppPrefsStore((s) => s.lang);
  const setLang = useAppPrefsStore((s) => s.setLang);

  return {
    lang,
    setLang,
    t: (key: string) => translateKey(key, lang),
    pick: (en: string, bn: string) => (lang === "bn" ? bn : en),
    label: (raw: string, slug?: string | null) => localizeSlugOrLabel(raw, slug, lang),
  };
}

export type { AppLang };