export interface DeliveryRegion {
  id: string;
  nameEn: string;
  nameBn: string;
  divisionEn: string;
  divisionBn: string;
  isLaunchPriority?: boolean;
}

export const KUSHTIA_UPAZILAS: DeliveryRegion[] = [
  { id: "kushtia_sadar", nameEn: "Kushtia Sadar", nameBn: "কুষ্টিয়া সদর", divisionEn: "Khulna", divisionBn: "খুলনা", isLaunchPriority: true },
  { id: "mirpur", nameEn: "Mirpur", nameBn: "মিরপুর", divisionEn: "Khulna", divisionBn: "খুলনা", isLaunchPriority: true },
  { id: "bheramara", nameEn: "Bheramara", nameBn: "ভেড়ামারা", divisionEn: "Khulna", divisionBn: "খুলনা", isLaunchPriority: true },
  { id: "kumarkhali", nameEn: "Kumarkhali", nameBn: "কুমারখালী", divisionEn: "Khulna", divisionBn: "খুলনা", isLaunchPriority: true },
  { id: "khoksa", nameEn: "Khoksa", nameBn: "খোকসা", divisionEn: "Khulna", divisionBn: "খুলনা", isLaunchPriority: true },
  { id: "daulatpur", nameEn: "Daulatpur", nameBn: "দৌলতপুর", divisionEn: "Khulna", divisionBn: "খুলনা", isLaunchPriority: true },
];

export const BD_DIVISIONS = [
  { slug: "khulna", en: "Khulna", bn: "খুলনা" },
  { slug: "dhaka", en: "Dhaka", bn: "ঢাকা" },
  { slug: "chattogram", en: "Chattogram", bn: "চট্টগ্রাম" },
  { slug: "rajshahi", en: "Rajshahi", bn: "রাজশাহী" },
  { slug: "sylhet", en: "Sylhet", bn: "সিলেট" },
  { slug: "barishal", en: "Barishal", bn: "বরিশাল" },
  { slug: "rangpur", en: "Rangpur", bn: "রংপুর" },
  { slug: "mymensingh", en: "Mymensingh", bn: "ময়মনসিংহ" },
] as const;

export function isInsideKushtia(district?: string | null): boolean {
  if (!district) return true;
  const d = district.toLowerCase();
  return d.includes("kushtia") || d.includes("কুষ্টিয়া");
}

export function getCourierOptionsForDistrict(district?: string | null) {
  if (isInsideKushtia(district)) {
    return [
      { id: "kushtia_std", nameEn: "Kushtia Inside Standard", nameBn: "কুষ্টিয়ার ভেতরে স্ট্যান্ডার্ড", eta: "1-2 Days", fee: 60 },
      { id: "kushtia_exp", nameEn: "Kushtia Same-Day Express", nameBn: "কুষ্টিয়া সেম-ডে এক্সপ্রেস", eta: "6-12 Hours", fee: 80 },
    ];
  }
  return [
    { id: "outside_std", nameEn: "All BD Courier (Steadfast / Pathao / RedX)", nameBn: "সারা বাংলাদেশ কুরিয়ার (Steadfast/Pathao)", eta: "2-4 Days", fee: 120 },
    { id: "outside_exp", nameEn: "All BD Priority Express", nameBn: "সারা বাংলাদেশ প্রায়োরিটি এক্সপ্রেস", eta: "1-2 Days", fee: 150 },
  ];
}