export interface MallCategoryNode {
  slug: string;
  parentSlug: string | null;
  nameEn: string;
  nameBn: string | null;
  imageUrl: string | null;
  emoji: string | null;
  sortOrder: number;
}

export interface MallTab {
  slug: string;
  title: string;
  iconUrl: string | null;
  emoji: string | null;
}

export interface MallCategoryTile {
  id: string;
  categoryKey: string;
  name: string;
  imageUrl: string | null;
  emoji: string | null;
  actionType: string | null;
  actionValue: string | null;
}