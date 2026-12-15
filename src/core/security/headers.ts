import type { NextResponse } from "next/server";

// Content-Security-Policy: যতটা সম্ভব কঠোর, কিন্তু সাইটের আসল resource অনুযায়ী।
// - script/style-এ 'unsafe-inline': Next.js-এর inline bootstrap script ও React inline
//   style-এর জন্য; nonce-ভিত্তিক CSP-তে static/ISR পেজ dynamic হয়ে ভাঙার ঝুঁকি ছিল।
// - img/media-তে https:: vendor-রা বাইরের URL থেকে product ছবি/ভিডিও দিতে পারেন।
// - connect: Supabase API/realtime (https+wss) ও Firebase push (FCM/installations)।
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://fcm.googleapis.com https://fcmregistrations.googleapis.com https://firebaseinstallations.googleapis.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://*.supabase.co https://accounts.google.com https://www.facebook.com https://facebook.com",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

export function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-XSS-Protection", "0");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }
  return res;
}