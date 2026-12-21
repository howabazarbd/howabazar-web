import type { NextConfig } from "next";
import { CONTENT_SECURITY_POLICY } from "./src/core/security/headers";

const securityHeaders = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      // (mall) is a route group, so /mall/* has no route and 404s.
      // Send legacy/bookmarked /mall URLs to the real routes:
      // /mall and /mall/home -> /, /mall/product/<id> -> /product/<id>.
      { source: "/mall", destination: "/", permanent: true },
      { source: "/mall/home", destination: "/", permanent: true },
      { source: "/mall/:path*", destination: "/:path*", permanent: true },
      // The wildcard above can win over /mall/home, landing on /home;
      // /home and bare /product have no route either, so send them home.
      { source: "/home", destination: "/", permanent: true },
      { source: "/product", destination: "/", permanent: true }, 
      // Legacy /ad/*, /post/* and /news/* have no route either; send them home. 
      { source: "/ad", destination: "/", permanent: true }, 
      { source: "/ad/:path*", destination: "/", permanent: true }, 
      { source: "/post", destination: "/", permanent: true }, 
      { source: "/post/:path*", destination: "/", permanent: true }, 
      { source: "/news", destination: "/", permanent: true }, 
      { source: "/news/:path*", destination: "/", permanent: true },
      { source: "/marketplace", destination: "/shop", permanent: true },
      { source: "/marketplace/:path*", destination: "/shop", permanent: true },
      { source: "/social", destination: "/", permanent: true },
      { source: "/social/:path*", destination: "/", permanent: true },
    ];
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Cap srcset widths at real display sizes (no 3840w card images);
    // this also shrinks the HTML/RSC payload on listing pages.
    deviceSizes: [360, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 192, 256, 384],
    qualities: [70, 75],
    minimumCacheTTL: 60 * 60 * 24 * 7,
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/firebase-messaging-sw.js",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/:file(ekanno-logo.svg|ekanno-icon.svg|manifest.json)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      { source: "/(.*)", headers: securityHeaders },
    ];
  },
};

export default nextConfig;
