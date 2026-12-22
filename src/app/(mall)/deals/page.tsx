import { repositories } from "@/infrastructure/RepositoryProvider";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";
import { AppMallSections } from "@/components/mall/home/AppMallSections";
import { getMallRemoteBundle } from "@/core/config/mallRemote";

export const revalidate = 60;

export default async function DealsPage() {
  const [live, remote] = await Promise.all([
    repositories.product.listProducts({ sort: "popular", limit: 48 }).catch(() => []),
    getMallRemoteBundle(),
  ]);
  const products = live.filter((p) => p.discountPercent || p.oldPrice || p.isCombo);

  return (
    <SafeBoundary>
      <div className="lg:hidden"><AppMallSections only="mega" products={live} coupons={remote.coupons} megaSale={remote.megaSale} /></div>
      <AmazonDealsDesktop
        products={products}
        pageTitle="Hot Deals & Mega Sale"
        pageTitleBn="হট ডিল ও মেগা সেল"
        pageSubtitle="Dhaka Express & Nationwide Cash on Delivery"
        pageSubtitleBn="ঢাকা এক্সপ্রেস ও সারা দেশে ক্যাশ অন ডেলিভারি"
        defaultFilter="all"
        hideMobileHeader
        megaSale={remote.megaSale}
      />
    </SafeBoundary>
  );
}