"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronRight, Menu, Sparkles } from "lucide-react";
import { useTranslation } from "@/core/i18n/useTranslation";
import type { MallCategoryNode } from "@/core/domain/mall/Category";

const NAV_CATEGORIES = [
  { slug: "woman", en: "Woman", bn: "নারী", grad: "from-rose-600 via-pink-600 to-fuchsia-600" },
  { slug: "man", en: "Man", bn: "পুরুষ", grad: "from-slate-800 via-slate-700 to-red-800" },
  { slug: "kids", en: "Kids", bn: "কিডস", grad: "from-amber-500 via-orange-500 to-rose-500" },
  { slug: "shoes", en: "Shoes", bn: "জুতা", grad: "from-emerald-700 via-teal-600 to-cyan-600" },
  { slug: "bags", en: "Bags", bn: "ব্যাগ", grad: "from-stone-800 via-amber-800 to-amber-600" },
  { slug: "jewellery", en: "Jewellery", bn: "গহনা", grad: "from-amber-600 via-yellow-600 to-rose-600" },
  { slug: "beauty", en: "Beauty", bn: "বিউটি", grad: "from-pink-600 via-rose-500 to-purple-600" },
  { slug: "mobile", en: "Mobile", bn: "মোবাইল", grad: "from-blue-700 via-indigo-700 to-violet-700" },
  { slug: "electronics", en: "Electronics", bn: "ইলেকট্রনিক্স", grad: "from-slate-900 via-blue-900 to-cyan-700" },
  { slug: "home", en: "Home", bn: "হোম", grad: "from-teal-700 via-emerald-600 to-lime-600" },
  { slug: "sports", en: "Sports", bn: "স্পোর্টস", grad: "from-orange-600 via-red-600 to-rose-700" },
  { slug: "gifts", en: "Gifts", bn: "গিফটস", grad: "from-purple-700 via-fuchsia-600 to-pink-500" },
  { slug: "underwear", en: "Underwear", bn: "আন্ডারওয়্যার", grad: "from-rose-700 via-pink-700 to-slate-800" },
  { slug: "others", en: "Others", bn: "অন্যান্য", grad: "from-teal-800 via-emerald-700 to-teal-600" },
] as const;

let cachedCategoriesPromise: Promise<MallCategoryNode[]> | null = null;
let cachedCategoriesData: MallCategoryNode[] | null = null;

function loadAllCategoriesOnce(): Promise<MallCategoryNode[]> {
  if (cachedCategoriesData) return Promise.resolve(cachedCategoriesData);
  if (!cachedCategoriesPromise) {
    cachedCategoriesPromise = fetch("/api/mall/categories")
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((json: { categories?: MallCategoryNode[] }) => {
        const list = Array.isArray(json.categories) ? json.categories : [];
        cachedCategoriesData = list;
        return list;
      })
      .catch(() => []);
  }
  return cachedCategoriesPromise;
}

export function DesktopSubNav() {
  const pathname = usePathname();
  const { lang, pick } = useTranslation();

  const [allNodes, setAllNodes] = useState<MallCategoryNode[]>(() => cachedCategoriesData ?? []);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    loadAllCategoriesOnce().then((list) => {
      if (active && list.length > 0) setAllNodes(list);
    });
    return () => {
      active = false;
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Close mega menu on route navigation
  useEffect(() => {
    setHoveredSlug(null);
  }, [pathname]);

  const bySlug = useMemo(() => {
    const map = new Map<string, MallCategoryNode>();
    for (const n of allNodes) map.set(n.slug, n);
    return map;
  }, [allNodes]);

  const childrenByParent = useMemo(() => {
    const map = new Map<string, MallCategoryNode[]>();
    for (const n of allNodes) {
      if (!n.parentSlug) continue;
      const arr = map.get(n.parentSlug) ?? [];
      arr.push(n);
      map.set(n.parentSlug, arr);
    }
    return map;
  }, [allNodes]);

  const clearTimers = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleEnterTab = (slug: string) => {
    clearTimers();
    if (hoveredSlug) {
      setHoveredSlug(slug);
    } else {
      openTimerRef.current = setTimeout(() => setHoveredSlug(slug), 55);
    }
  };

  const handleLeaveNav = () => {
    clearTimers();
    closeTimerRef.current = setTimeout(() => setHoveredSlug(null), 140);
  };

  const handleEnterPanel = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const activeNavCat = useMemo(
    () => NAV_CATEGORIES.find((c) => c.slug === hoveredSlug) ?? null,
    [hoveredSlug]
  );

  const activeNode = hoveredSlug ? bySlug.get(hoveredSlug) ?? null : null;
  const activeChildren = useMemo(() => {
    if (!hoveredSlug) return [];
    if (hoveredSlug === "all") {
      const roots = allNodes.filter((n) => !n.parentSlug);
      if (roots.length > 0) return roots;
      return NAV_CATEGORIES.map((c, idx) => ({
        slug: c.slug,
        parentSlug: null,
        nameEn: c.en,
        nameBn: c.bn,
        imageUrl: null,
        emoji: null,
        sortOrder: idx,
      }));
    }
    return childrenByParent.get(hoveredSlug) ?? [];
  }, [hoveredSlug, allNodes, childrenByParent]);

  const hasGrandChildren = useMemo(
    () => activeChildren.some((c) => (childrenByParent.get(c.slug)?.length ?? 0) > 0),
    [activeChildren, childrenByParent]
  );

  const nodeLabel = (n: MallCategoryNode) =>
    lang === "bn" ? (n.nameBn?.trim() || n.nameEn) : n.nameEn;

  const hoveredTitle = hoveredSlug === "all"
    ? pick("All Categories", "সব ক্যাটাগরি")
    : activeNode
      ? nodeLabel(activeNode)
      : activeNavCat
        ? (lang === "bn" ? activeNavCat.bn : activeNavCat.en)
        : "";

  return (
    <nav
      className="hidden lg:block relative z-40 bg-[#195851] text-white"
      onMouseLeave={handleLeaveNav}
    >
      <div className="flex h-[39px] w-full items-center gap-0.5 px-3 text-[13px] font-medium overflow-x-auto no-scrollbar">
        <Link
          href="/category/all"
          onMouseEnter={() => handleEnterTab("all")}
          onClick={() => setHoveredSlug(null)}
          className={`flex items-center gap-1 rounded-t-md px-2.5 py-1.5 font-bold shrink-0 transition ${
            hoveredSlug === "all"
              ? "bg-white text-[#195851]"
              : pathname === "/category/all"
                ? "ring-1 ring-white rounded-sm"
                : "hover:ring-1 hover:ring-white/80 rounded-sm"
          }`}
        >
          <Menu className="h-4 w-4" />
          <span>{pick("All", "সব")}</span>
        </Link>

        <Link
          href="/deals"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/deals" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Today's Deals", "আজকের ডিলস")}
        </Link>

        <Link
          href="/flash-deals"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/flash-deals" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Flash Deals", "ফ্ল্যাশ ডিল")}
        </Link>

        <Link
          href="/combos"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/combos" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Combo Zone", "কম্বো জোন")}
        </Link>

        <Link
          href="/wholesale"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition font-bold text-emerald-200 ${
            pathname.startsWith("/wholesale") ? "ring-1 ring-white text-amber-300" : ""
          }`}
        >
          {pick("Wholesale", "পাইকারি")}
        </Link>

        <Link
          href="/top-rankings"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/top-rankings" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Top Rankings", "টপ র‍্যাংকিং")}
        </Link>

        <Link
          href="/trending"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/trending" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Reels", "রিলস")}
        </Link>

        <Link
          href="/shop"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname.startsWith("/shop") ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Stores", "দোকান")}
        </Link>

        <Link
          href="/account/coupons"
          onMouseEnter={() => handleLeaveNav()}
          className={`rounded-sm px-2 py-1 hover:ring-1 hover:ring-white shrink-0 transition ${
            pathname === "/account/coupons" ? "ring-1 ring-white font-bold text-amber-300" : ""
          }`}
        >
          {pick("Coupons", "কুপন")}
        </Link>

        {NAV_CATEGORIES.map((cat) => {
          const href = `/category/${cat.slug}`;
          const active = pathname === href;
          const isHovered = hoveredSlug === cat.slug;
          return (
            <Link
              key={cat.slug}
              href={href}
              onMouseEnter={() => handleEnterTab(cat.slug)}
              onClick={() => setHoveredSlug(null)}
              className={`px-2.5 py-1.5 shrink-0 transition whitespace-nowrap ${
                isHovered
                  ? "bg-white text-[#195851] font-bold rounded-t-md shadow-sm"
                  : active
                    ? "ring-1 ring-white font-bold text-amber-300 rounded-sm"
                    : "hover:ring-1 hover:ring-white/80 rounded-sm"
              }`}
            >
              {lang === "bn" ? cat.bn : cat.en}
            </Link>
          );
        })}

        <div className="flex-1" />

        <Link
          href="/seller"
          onMouseEnter={() => handleLeaveNav()}
          className="rounded-sm px-2.5 py-1 text-[13px] font-bold text-amber-300 hover:ring-1 hover:ring-white shrink-0 transition"
        >
          {pick("Sell", "বিক্রি করুন")}
        </Link>
      </div>

      {/* Noon.com-Style Full-Width Hover Mega Menu */}
      {hoveredSlug && (
        <div
          onMouseEnter={handleEnterPanel}
          onMouseLeave={handleLeaveNav}
          className="absolute left-0 right-0 top-[39px] z-50 bg-white text-slate-800 shadow-[0_18px_40px_-10px_rgba(15,23,42,0.22)] border-t border-slate-100 border-b border-slate-200 animate-in fade-in duration-150"
        >
          <div className="mx-auto max-w-[1440px] px-6 py-5">
            <div className="flex items-start gap-8">
              {/* Left Multi-Column Subcategories Area */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight">
                      {hoveredTitle}
                    </h3>
                    {activeChildren.length > 0 && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#195851]">
                        {activeChildren.length} {pick("Categories", "ক্যাটাগরি")}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/category/${hoveredSlug}`}
                    onClick={() => setHoveredSlug(null)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#195851] hover:text-[#A91D7A] transition"
                  >
                    <span>{pick(`Shop all ${hoveredTitle}`, `${hoveredTitle}-এর সব দেখুন`)}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {activeChildren.length === 0 ? (
                  <div className="py-6 text-sm text-slate-500 flex items-center justify-between">
                    <span>
                      {pick(
                        `Explore latest collections & top products in ${hoveredTitle}.`,
                        `${hoveredTitle}-এর সেরা ও নতুন পণ্যগুলো দেখুন।`
                      )}
                    </span>
                    <Link
                      href={`/category/${hoveredSlug}`}
                      onClick={() => setHoveredSlug(null)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#195851] px-4 py-2 text-xs font-bold text-white hover:bg-[#134640]"
                    >
                      <span>{pick("Browse Products", "পণ্য দেখুন")}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : hasGrandChildren ? (
                  /* 3-level Noon-style grouped columns */
                  <div className="grid grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-5">
                    {activeChildren.map((group) => {
                      const subItems = childrenByParent.get(group.slug) ?? [];
                      return (
                        <div key={group.slug} className="min-w-0">
                          <Link
                            href={`/category/${group.slug}`}
                            onClick={() => setHoveredSlug(null)}
                            className="block text-[13px] font-bold text-slate-900 hover:text-[#A91D7A] mb-2 truncate"
                          >
                            {nodeLabel(group)}
                          </Link>
                          <ul className="space-y-1.5">
                            {subItems.map((sub) => (
                              <li key={sub.slug}>
                                <Link
                                  href={`/category/${sub.slug}`}
                                  onClick={() => setHoveredSlug(null)}
                                  className="block text-[12.5px] text-slate-600 hover:text-[#195851] hover:translate-x-0.5 transition truncate"
                                >
                                  {nodeLabel(sub)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* 2-level clean Noon-style multi-column grid with crisp mini icons */
                  <div className="grid grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-2">
                    {activeChildren.map((child) => (
                      <Link
                        key={child.slug}
                        href={`/category/${child.slug}`}
                        onClick={() => setHoveredSlug(null)}
                        className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 transition"
                      >
                        <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200/80 overflow-hidden flex items-center justify-center shrink-0">
                          {child.imageUrl && child.imageUrl.startsWith("http") ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={child.imageUrl}
                              alt={nodeLabel(child)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-sm">{child.emoji || "🛍️"}</span>
                          )}
                        </div>
                        <span className="text-[13px] font-medium text-slate-700 group-hover:text-[#195851] group-hover:font-semibold truncate">
                          {nodeLabel(child)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Quick Bottom Bar inside Mega Menu (like Noon's Top Links strip) */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mr-1">
                    {pick("Quick Explore:", "দ্রুত দেখুন:")}
                  </span>
                  <Link
                    href="/deals"
                    onClick={() => setHoveredSlug(null)}
                    className="rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-[#195851] px-3 py-1 font-semibold text-slate-700 transition"
                  >
                    {pick("Today's Deals", "আজকের ডিলস")}
                  </Link>
                  <Link
                    href="/flash-deals"
                    onClick={() => setHoveredSlug(null)}
                    className="rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-[#195851] px-3 py-1 font-semibold text-slate-700 transition"
                  >
                    {pick("Flash Deals", "ফ্ল্যাশ ডিল")}
                  </Link>
                  <Link
                    href="/combos"
                    onClick={() => setHoveredSlug(null)}
                    className="rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-[#195851] px-3 py-1 font-semibold text-slate-700 transition"
                  >
                    {pick("Combo Zone", "কম্বো জোন")}
                  </Link>
                  <Link
                    href="/shop"
                    onClick={() => setHoveredSlug(null)}
                    className="rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-[#195851] px-3 py-1 font-semibold text-slate-700 transition"
                  >
                    {pick("Official Stores", "অফিশিয়াল স্টোর")}
                  </Link>
                </div>
              </div>

              {/* Right Side Featured Category Card (Noon.com Style) */}
              <Link
                href={`/category/${hoveredSlug}`}
                onClick={() => setHoveredSlug(null)}
                className={`group relative w-[250px] xl:w-[290px] h-[240px] rounded-xl overflow-hidden shrink-0 bg-gradient-to-br ${
                  activeNavCat?.grad ?? "from-[#00453E] via-[#195851] to-emerald-600"
                } shadow-md hover:shadow-lg transition`}
              >
                {activeNode?.imageUrl && activeNode.imageUrl.startsWith("http") && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeNode.imageUrl}
                    alt={hoveredTitle}
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition duration-300"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="relative z-10 h-full flex flex-col justify-between p-4 text-white">
                  <div className="inline-flex items-center gap-1 self-start rounded-full bg-white/20 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 text-amber-300" />
                    <span>EKANNO MALL</span>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-white/85 uppercase tracking-wider">
                      {pick("Featured Collection", "সেরা কালেকশন")}
                    </p>
                    <h4 className="text-xl font-black tracking-tight mt-0.5">
                      {hoveredTitle}
                    </h4>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white text-slate-900 px-3 py-1 text-[11px] font-extrabold group-hover:bg-amber-300 transition">
                      <span>{pick("Shop Now", "এখনই কিনুন")}</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}