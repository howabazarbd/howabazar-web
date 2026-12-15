import type { MetadataRoute } from "next";

const SITE_URL = "https://ekanno.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/account", "/seller", "/vendor", "/admin",
          "/cart", "/checkout", "/wholesale/cart", "/wholesale/checkout",
          "/login", "/signup", "/forgot-password", "/reset-password",
          "/auth", "/api",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
