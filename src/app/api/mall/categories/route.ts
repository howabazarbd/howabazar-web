import { NextResponse } from "next/server";
import { SupabaseCategoryRepo } from "@/infrastructure/supabase/repositories/SupabaseCategoryRepo";

export const revalidate = 300;

export async function GET() {
  try {
    const repo = new SupabaseCategoryRepo();
    const categories = await repo.getAll();
    return NextResponse.json(
      { categories },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch {
    return NextResponse.json({ categories: [] }, { status: 200 });
  }
}