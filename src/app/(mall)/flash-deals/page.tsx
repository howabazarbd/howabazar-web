import { repositories } from "@/infrastructure/RepositoryProvider";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { AppMallSections } from "@/components/mall/home/AppMallSections";

export const revalidate = 60;

export default async function FlashDealsPage() {
  const [live, flashSale] = await Promise.all([
    repositories.product.listProducts({ sort: "popular", limit: 48 }).catch(() => []),
    repositories.product.getActiveFlashSale().catch(() => null),
  ]);
  const flashFiltered = live.filter((p) => (p.discountPercent ?? 0) >= 15 || p.oldPrice);
  const products = flashFiltered.length > 0 ? flashFiltered : live;

  return (
    <SafeBoundary>
      <div className="lg:hidden"><AppMallSections only="flash" products={products} flashSale={flashSale} /></div>
      <AmazonDealsDesktop
        products={products}
        pageTitle="⚡ Flash Sale & Limited Time Offers"
        pageTitleBn="⚡ ফ্ল্যাশ সেল ও সীমিত সময়ের অফার"
        pageSubtitle="Biggest Discounts Live Now • Nationwide Cash on Delivery"
        pageSubtitleBn="চলমান সেরা ডিসকাউন্ট • সারা দেশে ক্যাশ অন ডেলিভারি"
        defaultFilter="all"
        hideMobileHeader
      />
    </SafeBoundary>
  );
}