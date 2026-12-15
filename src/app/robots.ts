import type { MetadataRoute } from "next";

const SITE_URL = "https://ekanno.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/seller",
        "/vendor",
        "/admin",
        "/cart",
        "/checkout",
        "/login",
        "/signup",
        "/auth",
        "/api",
        "/search",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
