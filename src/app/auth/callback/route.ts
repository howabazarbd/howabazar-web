import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/infrastructure/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/account";

  if (code) {
    const sb = await getSupabaseServerClient();
    if (sb) {
      await sb.auth.exchangeCodeForSession(code);
    }
  }
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  return NextResponse.redirect(`${origin}${safeNext}`);
}