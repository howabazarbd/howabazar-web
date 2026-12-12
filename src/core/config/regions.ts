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

export interface BdDistrict {
  en: string;
  bn: string;
  /** Division English name, matching BD_DIVISIONS[].en */
  divisionEn: string;
  /** Division slug, matching BD_DIVISIONS[].slug */
  divisionSlug: string;
}

/** All 64 districts of Bangladesh, grouped by division (BD_DIVISIONS order). */
export const BD_DISTRICTS: BdDistrict[] = [
  // Khulna division (10 districts)
  { en: "Bagerhat", bn: "বাগেরহাট", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Chuadanga", bn: "চুয়াডাঙ্গা", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Jashore", bn: "যশোর", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Jhenaidah", bn: "ঝিনাইদহ", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Khulna", bn: "খুলনা", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Kushtia", bn: "কুষ্টিয়া", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Magura", bn: "মাগুরা", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Meherpur", bn: "মেহেরপুর", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Narail", bn: "নড়াইল", divisionEn: "Khulna", divisionSlug: "khulna" },
  { en: "Satkhira", bn: "সাতক্ষীরা", divisionEn: "Khulna", divisionSlug: "khulna" },
  // Dhaka division (13 districts)
  { en: "Dhaka", bn: "ঢাকা", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Faridpur", bn: "ফরিদপুর", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Gazipur", bn: "গাজীপুর", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Gopalganj", bn: "গোপালগঞ্জ", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Kishoreganj", bn: "কিশোরগঞ্জ", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Madaripur", bn: "মাদারীপুর", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Manikganj", bn: "মানিকগঞ্জ", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Munshiganj", bn: "মুন্সীগঞ্জ", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Narayanganj", bn: "নারায়ণগঞ্জ", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Narsingdi", bn: "নরসিংদী", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Rajbari", bn: "রাজবাড়ী", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Shariatpur", bn: "শরীয়তপুর", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  { en: "Tangail", bn: "টাঙ্গাইল", divisionEn: "Dhaka", divisionSlug: "dhaka" },
  // Chattogram division (11 districts)
  { en: "Bandarban", bn: "বান্দরবান", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Brahmanbaria", bn: "ব্রাহ্মণবাড়িয়া", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Chandpur", bn: "চাঁদপুর", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Chattogram", bn: "চট্টগ্রাম", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Cox's Bazar", bn: "কক্সবাজার", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Cumilla", bn: "কুমিল্লা", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Feni", bn: "ফেনী", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Khagrachhari", bn: "খাগড়াছড়ি", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Lakshmipur", bn: "লক্ষ্মীপুর", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Noakhali", bn: "নোয়াখালী", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  { en: "Rangamati", bn: "রাঙ্গামাটি", divisionEn: "Chattogram", divisionSlug: "chattogram" },
  // Rajshahi division (8 districts)
  { en: "Bogura", bn: "বগুড়া", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  { en: "Chapai Nawabganj", bn: "চাঁপাইনবাবগঞ্জ", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  { en: "Joypurhat", bn: "জয়পুরহাট", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  { en: "Naogaon", bn: "নওগাঁ", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  { en: "Natore", bn: "নাটোর", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  { en: "Pabna", bn: "পাবনা", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  { en: "Rajshahi", bn: "রাজশাহী", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  { en: "Sirajganj", bn: "সিরাজগঞ্জ", divisionEn: "Rajshahi", divisionSlug: "rajshahi" },
  // Sylhet division (4 districts)
  { en: "Habiganj", bn: "হবিগঞ্জ", divisionEn: "Sylhet", divisionSlug: "sylhet" },
  { en: "Moulvibazar", bn: "মৌলভীবাজার", divisionEn: "Sylhet", divisionSlug: "sylhet" },
  { en: "Sunamganj", bn: "সুনামগঞ্জ", divisionEn: "Sylhet", divisionSlug: "sylhet" },
  { en: "Sylhet", bn: "সিলেট", divisionEn: "Sylhet", divisionSlug: "sylhet" },
  // Barishal division (6 districts)
  { en: "Barguna", bn: "বরগুনা", divisionEn: "Barishal", divisionSlug: "barishal" },
  { en: "Barishal", bn: "বরিশাল", divisionEn: "Barishal", divisionSlug: "barishal" },
  { en: "Bhola", bn: "ভোলা", divisionEn: "Barishal", divisionSlug: "barishal" },
  { en: "Jhalokati", bn: "ঝালকাঠি", divisionEn: "Barishal", divisionSlug: "barishal" },
  { en: "Patuakhali", bn: "পটুয়াখালী", divisionEn: "Barishal", divisionSlug: "barishal" },
  { en: "Pirojpur", bn: "পিরোজপুর", divisionEn: "Barishal", divisionSlug: "barishal" },
  // Rangpur division (8 districts)
  { en: "Dinajpur", bn: "দিনাজপুর", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  { en: "Gaibandha", bn: "গাইবান্ধা", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  { en: "Kurigram", bn: "কুড়িগ্রাম", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  { en: "Lalmonirhat", bn: "লালমনিরহাট", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  { en: "Nilphamari", bn: "নীলফামারী", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  { en: "Panchagarh", bn: "পঞ্চগড়", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  { en: "Rangpur", bn: "রংপুর", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  { en: "Thakurgaon", bn: "ঠাকুরগাঁও", divisionEn: "Rangpur", divisionSlug: "rangpur" },
  // Mymensingh division (4 districts)
  { en: "Jamalpur", bn: "জামালপুর", divisionEn: "Mymensingh", divisionSlug: "mymensingh" },
  { en: "Mymensingh", bn: "ময়মনসিংহ", divisionEn: "Mymensingh", divisionSlug: "mymensingh" },
  { en: "Netrokona", bn: "নেত্রকোণা", divisionEn: "Mymensingh", divisionSlug: "mymensingh" },
  { en: "Sherpur", bn: "শেরপুর", divisionEn: "Mymensingh", divisionSlug: "mymensingh" },
];

/** Districts of a division; accepts the division English name or slug. */
export function districtsForDivision(division?: string | null): BdDistrict[] {
  if (!division) return [];
  const key = division.trim().toLowerCase();
  return BD_DISTRICTS.filter(
    (d) => d.divisionEn.toLowerCase() === key || d.divisionSlug === key
  );
}

/** Division (from BD_DIVISIONS) a district belongs to, if known. */
export function divisionForDistrict(district?: string | null) {
  if (!district) return undefined;
  const key = district.trim().toLowerCase();
  const found = BD_DISTRICTS.find(
    (d) => d.en.toLowerCase() === key || d.bn === district.trim()
  );
  return found ? BD_DIVISIONS.find((d) => d.slug === found.divisionSlug) : undefined;
}

/**
 * Daraz-style delivery zones by buyer district:
 * - Dhaka district: Standard ৳70 (1-2 days), Express ৳120 (6-12 hours)
 * - Outside Dhaka (all other 63 districts): Standard ৳120 (2-4 days), Express ৳150 (1-2 days)
 * Empty/unknown district defaults to the outside-Dhaka zone (never the cheaper
 * Dhaka rate), so a missing district can never undercharge delivery.
 * Keep in sync with mall_shipping_options (migration 012).
 */
export function isInsideDhaka(district?: string | null): boolean {
  if (!district) return false;
  const d = district.trim().toLowerCase();
  return d === "dhaka" || d.includes("dhaka district") || district.includes("ঢাকা");
}

export function getCourierOptionsForDistrict(district?: string | null) {
  if (isInsideDhaka(district)) {
    return [
      { id: "dhaka_std", nameEn: "Dhaka Standard Delivery", nameBn: "ঢাকার ভেতরে স্ট্যান্ডার্ড ডেলিভারি", eta: "1-2 Days", fee: 70 },
      { id: "dhaka_exp", nameEn: "Dhaka Express Delivery", nameBn: "ঢাকার ভেতরে এক্সপ্রেস ডেলিভারি", eta: "6-12 Hours", fee: 120 },
    ];
  }
  return [
    { id: "outside_std", nameEn: "Outside Dhaka Standard Delivery", nameBn: "ঢাকার বাইরে স্ট্যান্ডার্ড ডেলিভারি", eta: "2-4 Days", fee: 120 },
    { id: "outside_exp", nameEn: "Outside Dhaka Express Delivery", nameBn: "ঢাকার বাইরে এক্সপ্রেস ডেলিভারি", eta: "1-2 Days", fee: 150 },
  ];
}