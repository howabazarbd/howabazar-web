import type { HomePort } from "@/core/ports/HomePort";
import type { MallTab } from "@/core/domain/mall/Category";
import type { MallSection } from "@/core/domain/mall/HomeSection";
import { rustFetch } from "../httpClient";

export class RustHomeRepo implements HomePort {
  getTabs(): Promise<MallTab[]> {
    return rustFetch<MallTab[]>("/v1/mall/tabs");
  }
  getSections(tabSlug: string, lang: "en" | "bn" = "en"): Promise<MallSection[]> {
    return rustFetch<MallSection[]>(`/v1/mall/sections?tab=${encodeURIComponent(tabSlug)}&lang=${lang}`);
  }
}