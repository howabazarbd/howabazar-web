import type { MallProduct } from "./Product";
import type { MallCategoryTile } from "./Category";

export interface MallBanner {
  id: string;
  imageUrl: string | null;
  title: string | null;
  actionType: string | null;
  actionValue: string | null;
}

export interface MallSection {
  id: string;
  type:
    | "banner_carousel"
    | "promo_banner_row"
    | "full_banner"
    | "style_cards"
    | "category_grid"
    | "hot_deals"
    | "product_grid"
    | "flash_sale";
  title: string | null;
  columns: number;
  endsAt: string | null;
  actionType: string | null;
  actionValue: string | null;
  banners: MallBanner[];
  categories: MallCategoryTile[];
  products: MallProduct[];
}