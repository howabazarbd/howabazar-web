import type { CategoryPort } from "@/core/ports/CategoryPort";
import type { MallCategoryNode } from "@/core/domain/mall/Category";
import { getSupabasePublicClient } from "../server";
import { mapCategoryNodeDto } from "../mappers/mallMappers";
import { getCached, setCached } from "@/infrastructure/cache/memoryCache";

export class SupabaseCategoryRepo implements CategoryPort {
  async getAll(): Promise<MallCategoryNode[]> {
    const hit = getCached<MallCategoryNode[]>("mall_categories_all");
    if (hit) return hit;

    const sb = getSupabasePublicClient();
    if (!sb) return [];

    const { data, error } = await sb
      .from("mall_categories")
      .select("slug, parent_slug, name_en, name_bn, image_url, emoji, sort_order")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .limit(1000);

    if (error || !data) return [];
    const mapped = data.map(mapCategoryNodeDto);
    setCached("mall_categories_all", mapped, 5 * 60_000);
    return mapped;
  }

  async getRoots(): Promise<MallCategoryNode[]> {
    const all = await this.getAll();
    return all.filter((c) => !c.parentSlug);
  }

  async getChildren(parentSlug: string): Promise<MallCategoryNode[]> {
    const all = await this.getAll();
    return all.filter((c) => c.parentSlug === parentSlug);
  }

  async getSubtreeSlugs(slug: string): Promise<string[]> {
    const all = await this.getAll();
    const byParent = new Map<string, MallCategoryNode[]>();
    for (const node of all) {
      if (!node.parentSlug) continue;
      const list = byParent.get(node.parentSlug) ?? [];
      list.push(node);
      byParent.set(node.parentSlug, list);
    }

    const result = new Set<string>([slug]);
    const queue = [slug];
    while (queue.length > 0 && result.size < 200) {
      const current = queue.shift();
      if (!current) continue;
      for (const child of byParent.get(current) ?? []) {
        if (!result.has(child.slug)) {
          result.add(child.slug);
          queue.push(child.slug);
        }
      }
    }
    return Array.from(result);
  }
}