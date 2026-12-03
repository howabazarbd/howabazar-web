import type { MallCategoryNode } from "../domain/mall/Category";

export interface CategoryPort {
  getAll(): Promise<MallCategoryNode[]>;
  getRoots(): Promise<MallCategoryNode[]>;
  getChildren(parentSlug: string): Promise<MallCategoryNode[]>;
  getSubtreeSlugs(slug: string): Promise<string[]>;
}