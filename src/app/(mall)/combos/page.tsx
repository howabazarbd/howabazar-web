import { repositories } from "@/infrastructure/RepositoryProvider";
import { AmazonDealsDesktop } from "@/components/mall/deals/AmazonDealsDesktop";
import { SafeBoundary } from "@/components/common/SafeBoundary";

export const revalidate = 60;

export default async function CombosPage() {
  const live = await repositories.product
    .listProducts({ isComboOnly: true, limit: 48 })
    .catch(() => []);

  return (
    <SafeBoundary>
      <AmazonDealsDesktop
        products={live}
        pageTitle="🎁 Super Combo Zone"
        pageTitleBn="🎁 সুপার কম্বো জোন"
        pageSubtitle="Bundle packages with maximum savings for Man, Woman, Kids & Family"
        pageSubtitleBn="পুরুষ, নারী, শিশু ও পরিবারের জন্য সাশ্রয়ী কম্বো প্যাকেজ"
        defaultFilter="combo"
      />
    </SafeBoundary>
  );
}