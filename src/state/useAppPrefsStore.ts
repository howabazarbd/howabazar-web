"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppLang } from "@/core/i18n/dictionary";

interface AppPrefsState {
  lang: AppLang;
  regionName: string;
  setLang: (lang: AppLang) => void;
  setRegionName: (name: string) => void;
}

export const useAppPrefsStore = create<AppPrefsState>()(
  persist(
    (set) => ({
      lang: "en",
      regionName: "Kushtia",
      setLang: (lang) => set({ lang }),
      setRegionName: (regionName) => set({ regionName }),
    }),
    { name: "howabazar-prefs-v1" }
  )
);