import { NextRequest, NextResponse } from "next/server";
import { repositories } from "@/infrastructure/RepositoryProvider";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = (searchParams.get("slug") ?? "all").replace(/[^a-z0-9_-]/gi, "").slice(0, 40) || "all";
  const lang = searchParams.get("lang") === "bn" ? "bn" : "en";

  const [sections, products] = await Promise.all([
    repositories.home.getSections(slug, lang).catch(() => []),
    (async () => {
      if (slug === "all") return repositories.product.listProducts({ sort: "popular", limit: 24 });
      if (slug === "combo") return repositories.product.listProducts({ isComboOnly: true, limit: 24 });
      const keys = await repositories.category.getSubtreeSlugs(slug).catch(() => [slug]);
      return repositories.product.listProducts({ categoryIds: keys, sort: "popular", limit: 24 });
    })().catch(() => []),
  ]);

  return NextResponse.json({ sections, products });
}