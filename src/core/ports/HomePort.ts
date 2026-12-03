import type { MallTab } from "../domain/mall/Category";
import type { MallSection } from "../domain/mall/HomeSection";

export interface HomePort {
  getTabs(): Promise<MallTab[]>;
  getSections(tabSlug: string, lang?: "en" | "bn"): Promise<MallSection[]>;
}