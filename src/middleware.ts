import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/core/security/rateLimiter";
import { applySecurityHeaders } from "@/core/security/headers";

const PROTECTED_PREFIXES = [
  "/account",
  "/checkout",
  "/seller/dashboard",
  "/seller/products",
  "/seller/orders",
  "/seller/earnings",
  "/seller/settings",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    const ip =
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-real-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "anon";
    const rl = checkRateLimit(`api:${ip}`, 90, 60_000);
    if (!rl.allowed) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Too many requests. Please slow down." },
          { status: 429, headers: { "Retry-After": "60" } }
        )
      );
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      const origin = request.headers.get("origin");
      const host = request.headers.get("host");
      if (origin && host) {
        try {
          if (new URL(origin).host !== host) {
            return applySecurityHeaders(
              NextResponse.json({ error: "Forbidden origin" }, { status: 403 })
            );
          }
        } catch {
          return applySecurityHeaders(
            NextResponse.json({ error: "Invalid origin" }, { status: 403 })
          );
        }
      }
    }
  }

  if (
    PROTECTED_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    )
  ) {
    const hasSessionCookie = request.cookies
      .getAll()
      .some((c) => c.name.includes("auth-token") || c.name.includes("hb_session"));
    if (!hasSessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};