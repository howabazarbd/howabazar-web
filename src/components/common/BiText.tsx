"use client";

import { useTranslation } from "@/core/i18n/useTranslation";

export function BiText({ en, bn }: { en: string; bn: string }) {
  const { pick } = useTranslation();
  return <>{pick(en, bn)}</>;
}