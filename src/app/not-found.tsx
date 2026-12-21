import Link from "next/link";
import { BiText } from "@/components/common/BiText";

export default function NotFound() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 py-12 text-center bg-[#EAEDED]">
      <div className="max-w-md w-full rounded-2xl bg-white p-8 shadow-sm border border-gray-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ekanno-icon.svg" alt="Ekanno" width={52} height={52} className="mx-auto mb-3 h-12 w-12" />
        <h1 className="text-2xl font-extrabold text-gray-900">
          <BiText en="Page Not Found" bn="পেজটি পাওয়া যায়নি" />
        </h1>
        <p className="mt-2 text-xs text-gray-600">
          <BiText
            en="The page you are looking for moved or does not exist. Explore Ekanno Mall below:"
            bn="এই পেজটি পাওয়া যায়নি বা লিংকটি পরিবর্তিত হয়েছে। নিচের যেকোনো সেকশনে যেতে পারেন:"
          />
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 text-xs font-bold">
          <Link href="/" className="rounded-xl bg-brand-red py-2.5 text-white hover:opacity-95">
            <BiText en="Ekanno Home" bn="একান্ন হোম" />
          </Link>
          <Link href="/deals" className="rounded-xl bg-[#00453E] py-2.5 text-white hover:opacity-95">
            <BiText en="Today's Deals" bn="আজকের ডিলস" />
          </Link>
          <Link href="/combos" className="rounded-xl bg-gray-100 py-2.5 text-gray-900 hover:bg-gray-200">
            <BiText en="Combo Zone" bn="কম্বো জোন" />
          </Link>
          <Link href="/wholesale" className="rounded-xl bg-gray-100 py-2.5 text-gray-900 hover:bg-gray-200">
            <BiText en="Wholesale" bn="পাইকারি" />
          </Link>
          <Link href="/shop" className="rounded-xl bg-gray-100 py-2.5 text-gray-900 hover:bg-gray-200">
            <BiText en="Official Stores" bn="অফিশিয়াল স্টোর" />
          </Link>
          <Link href="/search" className="rounded-xl bg-gray-100 py-2.5 text-gray-900 hover:bg-gray-200">
            <BiText en="Search Products" bn="পণ্য খুঁজুন" />
          </Link>
        </div>
      </div>
    </div>
  );
}