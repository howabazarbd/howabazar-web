import { NextRequest, NextResponse } from "next/server";
import { repositories } from "@/infrastructure/RepositoryProvider";
import { sanitizeSearchQuery } from "@/core/security/sanitizer";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tab = sanitizeSearchQuery(searchParams.get("tab") ?? "all", 32).replace(/\s+/g, "_") || "all";
  const lang = searchParams.get("lang") === "bn" ? "bn" : "en";

  const sections = await repositories.home.getSections(tab, lang).catch(() => []);
  return NextResponse.json({ sections });
}