import type { MetadataRoute } from "next";

const SITE_URL = "https://ekanno.com";

// Public pages only. Product/shop URLs are added once the catalogue is
// production-ready, so test listings do not get indexed.
const PUBLIC_PATHS = [
  "",
  "/category/all",
  "/shop",
  "/deals",
  "/flash-deals",
  "/combos",
  "/trending",
  "/top-rankings",
  "/wholesale",
  "/sell",
  "/about",
  "/contact",
  "/faq",
  "/help",
  "/returns",
  "/refund-policy",
  "/terms",
  "/privacy",
  "/account-deletion",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
