import type { Metadata } from "next";

export const SITE_URL = "https://ekanno.com";
export const SITE_NAME = "Ekanno";
export const OG_IMAGE = "/og-image";
export const SITE_TITLE = "Ekanno (একান্ন) | Online Shopping Mall, Marketplace & Wholesale in Bangladesh";
export const SITE_DESCRIPTION =
  "Ekanno (একান্ন) — Bangladesh's online shopping mall from Kushtia. Shop fashion, electronics & daily essentials, buy-sell on the Marketplace, connect on TansonBook social, order wholesale, and shop from local vendor stores with Cash on Delivery across all 64 districts. একান্নে ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে কেনাকাটা করুন।";
export const SITE_KEYWORDS = [
  "Ekanno", "একান্ন", "ekanno.com", "online shopping Bangladesh", "online shopping BD",
  "Bangladesh online mall", "Kushtia online shopping", "কুষ্টিয়া অনলাইন শপিং",
  "cash on delivery Bangladesh", "ক্যাশ অন ডেলিভারি", "marketplace Bangladesh",
  "buy sell Bangladesh", "TansonBook", "wholesale Bangladesh", "পাইকারি বাজার",
  "vendor shop Bangladesh", "fashion Bangladesh", "electronics Bangladesh",
  "online store Kushtia", "ecommerce Bangladesh", "ই-কমার্স বাংলাদেশ",
];

export function pageMetadata(opts: {
  title: string; description: string; path: string;
  image?: string | null; type?: "website" | "article";
}): Metadata {
  const url = `${SITE_URL}${opts.path}`;
  const images = opts.image ? [{ url: opts.image, alt: opts.title }] : [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Ekanno — Mall, Marketplace, Social, Wholesale", type: "image/png" }];
  return {
    title: opts.title,
    description: opts.description,
    keywords: SITE_KEYWORDS,
    alternates: { canonical: url, languages: { "bn-BD": url, en: url, "x-default": url } },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: {
      title: `${opts.title} | Ekanno একান্ন`, description: opts.description, url,
      type: opts.type ?? "website", locale: "bn_BD", alternateLocale: ["en_US"],
      siteName: SITE_NAME, images,
    },
    twitter: { card: "summary_large_image", title: `${opts.title} | Ekanno একান্ন`, description: opts.description, images: images.map((i) => i.url) },
  };
}

export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": `${SITE_URL}/#organization`,
      name: "Ekanno", alternateName: ["একান্ন", "Ekanno Ltd", "HowaBazar"],
      url: SITE_URL, logo: `${SITE_URL}/ekanno-icon.svg`,
      description: SITE_DESCRIPTION,
      email: "support@ekanno.com",
      address: { "@type": "PostalAddress", addressLocality: "Kushtia", addressCountry: "BD" },
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "support@ekanno.com", availableLanguage: ["bn", "en"] },
      areaServed: { "@type": "Country", name: "Bangladesh" },
    },
    {
      "@type": "WebSite", "@id": `${SITE_URL}/#website`,
      name: "Ekanno", alternateName: "একান্ন", url: SITE_URL, inLanguage: ["bn-BD", "en"],
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "OnlineStore", "@id": `${SITE_URL}/#store`,
      name: "Ekanno", alternateName: "একান্ন", url: SITE_URL, logo: `${SITE_URL}/ekanno-icon.svg`,
      description: SITE_DESCRIPTION, currenciesAccepted: "BDT",
      paymentAccepted: "Cash on Delivery",
      address: { "@type": "PostalAddress", addressLocality: "Kushtia", addressCountry: "BD" },
      areaServed: { "@type": "Country", name: "Bangladesh" },
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}`,
    })),
  };
}
