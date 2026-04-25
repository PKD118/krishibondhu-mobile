import type { District } from "@/types/district";

/**
 * 64 districts of Bangladesh with bn / en names + lat/lng of district HQ.
 * Source: Wikipedia + open geographic data. Used for:
 * 1. Address pickers (signup, place-order)
 * 2. Per-product weather widget (lat/lng → OpenWeatherMap)
 */
export const DISTRICTS: District[] = [
  // Dhaka Division
  { code: "dhaka", bn: "ঢাকা", en: "Dhaka", lat: 23.8103, lng: 90.4125 },
  { code: "faridpur", bn: "ফরিদপুর", en: "Faridpur", lat: 23.6070, lng: 89.8429 },
  { code: "gazipur", bn: "গাজীপুর", en: "Gazipur", lat: 24.0958, lng: 90.4125 },
  { code: "gopalganj", bn: "গোপালগঞ্জ", en: "Gopalganj", lat: 23.0050, lng: 89.8266 },
  { code: "kishoreganj", bn: "কিশোরগঞ্জ", en: "Kishoreganj", lat: 24.4449, lng: 90.7766 },
  { code: "madaripur", bn: "মাদারীপুর", en: "Madaripur", lat: 23.1641, lng: 90.1897 },
  { code: "manikganj", bn: "মানিকগঞ্জ", en: "Manikganj", lat: 23.8617, lng: 90.0003 },
  { code: "munshiganj", bn: "মুন্সিগঞ্জ", en: "Munshiganj", lat: 23.5424, lng: 90.5305 },
  { code: "narayanganj", bn: "নারায়ণগঞ্জ", en: "Narayanganj", lat: 23.6238, lng: 90.5000 },
  { code: "narsingdi", bn: "নরসিংদী", en: "Narsingdi", lat: 23.9322, lng: 90.7150 },
  { code: "rajbari", bn: "রাজবাড়ী", en: "Rajbari", lat: 23.7574, lng: 89.6444 },
  { code: "shariatpur", bn: "শরীয়তপুর", en: "Shariatpur", lat: 23.2423, lng: 90.4348 },
  { code: "tangail", bn: "টাঙ্গাইল", en: "Tangail", lat: 24.2513, lng: 89.9167 },
  // Chittagong Division
  { code: "bandarban", bn: "বান্দরবান", en: "Bandarban", lat: 22.1953, lng: 92.2184 },
  { code: "brahmanbaria", bn: "ব্রাহ্মণবাড়িয়া", en: "Brahmanbaria", lat: 23.9571, lng: 91.1119 },
  { code: "chandpur", bn: "চাঁদপুর", en: "Chandpur", lat: 23.2333, lng: 90.6712 },
  { code: "chattogram", bn: "চট্টগ্রাম", en: "Chattogram", lat: 22.3569, lng: 91.7832 },
  { code: "comilla", bn: "কুমিল্লা", en: "Cumilla", lat: 23.4607, lng: 91.1809 },
  { code: "coxsbazar", bn: "কক্সবাজার", en: "Cox's Bazar", lat: 21.4272, lng: 92.0058 },
  { code: "feni", bn: "ফেনী", en: "Feni", lat: 23.0233, lng: 91.3878 },
  { code: "khagrachhari", bn: "খাগড়াছড়ি", en: "Khagrachhari", lat: 23.1193, lng: 91.9847 },
  { code: "lakshmipur", bn: "লক্ষ্মীপুর", en: "Lakshmipur", lat: 22.9447, lng: 90.8282 },
  { code: "noakhali", bn: "নোয়াখালী", en: "Noakhali", lat: 22.8696, lng: 91.0997 },
  { code: "rangamati", bn: "রাঙ্গামাটি", en: "Rangamati", lat: 22.7324, lng: 92.2985 },
  // Rajshahi Division
  { code: "bogura", bn: "বগুড়া", en: "Bogura", lat: 24.8465, lng: 89.3773 },
  { code: "joypurhat", bn: "জয়পুরহাট", en: "Joypurhat", lat: 25.0968, lng: 89.0227 },
  { code: "naogaon", bn: "নওগাঁ", en: "Naogaon", lat: 24.7936, lng: 88.9318 },
  { code: "natore", bn: "নাটোর", en: "Natore", lat: 24.4138, lng: 89.0006 },
  { code: "nawabganj", bn: "চাঁপাইনবাবগঞ্জ", en: "Chapainawabganj", lat: 24.5965, lng: 88.2775 },
  { code: "pabna", bn: "পাবনা", en: "Pabna", lat: 24.0064, lng: 89.2372 },
  { code: "rajshahi", bn: "রাজশাহী", en: "Rajshahi", lat: 24.3636, lng: 88.6241 },
  { code: "sirajganj", bn: "সিরাজগঞ্জ", en: "Sirajganj", lat: 24.4534, lng: 89.7006 },
  // Khulna Division
  { code: "bagerhat", bn: "বাগেরহাট", en: "Bagerhat", lat: 22.6515, lng: 89.7853 },
  { code: "chuadanga", bn: "চুয়াডাঙ্গা", en: "Chuadanga", lat: 23.6402, lng: 88.8410 },
  { code: "jashore", bn: "যশোর", en: "Jashore", lat: 23.1664, lng: 89.2081 },
  { code: "jhenaidah", bn: "ঝিনাইদহ", en: "Jhenaidah", lat: 23.5448, lng: 89.1539 },
  { code: "khulna", bn: "খুলনা", en: "Khulna", lat: 22.8456, lng: 89.5403 },
  { code: "kushtia", bn: "কুষ্টিয়া", en: "Kushtia", lat: 23.9013, lng: 89.1208 },
  { code: "magura", bn: "মাগুরা", en: "Magura", lat: 23.4854, lng: 89.4198 },
  { code: "meherpur", bn: "মেহেরপুর", en: "Meherpur", lat: 23.7622, lng: 88.6318 },
  { code: "narail", bn: "নড়াইল", en: "Narail", lat: 23.1729, lng: 89.5138 },
  { code: "satkhira", bn: "সাতক্ষীরা", en: "Satkhira", lat: 22.7185, lng: 89.0705 },
  // Barishal Division
  { code: "barguna", bn: "বরগুনা", en: "Barguna", lat: 22.1591, lng: 90.1265 },
  { code: "barishal", bn: "বরিশাল", en: "Barishal", lat: 22.7010, lng: 90.3535 },
  { code: "bhola", bn: "ভোলা", en: "Bhola", lat: 22.6859, lng: 90.6482 },
  { code: "jhalokathi", bn: "ঝালকাঠি", en: "Jhalokathi", lat: 22.6406, lng: 90.1987 },
  { code: "patuakhali", bn: "পটুয়াখালী", en: "Patuakhali", lat: 22.3596, lng: 90.3296 },
  { code: "pirojpur", bn: "পিরোজপুর", en: "Pirojpur", lat: 22.5790, lng: 89.9759 },
  // Sylhet Division
  { code: "habiganj", bn: "হবিগঞ্জ", en: "Habiganj", lat: 24.3745, lng: 91.4155 },
  { code: "moulvibazar", bn: "মৌলভীবাজার", en: "Moulvibazar", lat: 24.4829, lng: 91.7774 },
  { code: "sunamganj", bn: "সুনামগঞ্জ", en: "Sunamganj", lat: 25.0658, lng: 91.3950 },
  { code: "sylhet", bn: "সিলেট", en: "Sylhet", lat: 24.8949, lng: 91.8687 },
  // Rangpur Division
  { code: "dinajpur", bn: "দিনাজপুর", en: "Dinajpur", lat: 25.6217, lng: 88.6354 },
  { code: "gaibandha", bn: "গাইবান্ধা", en: "Gaibandha", lat: 25.3289, lng: 89.5283 },
  { code: "kurigram", bn: "কুড়িগ্রাম", en: "Kurigram", lat: 25.8054, lng: 89.6360 },
  { code: "lalmonirhat", bn: "লালমনিরহাট", en: "Lalmonirhat", lat: 25.9923, lng: 89.2847 },
  { code: "nilphamari", bn: "নীলফামারী", en: "Nilphamari", lat: 25.9317, lng: 88.8560 },
  { code: "panchagarh", bn: "পঞ্চগড়", en: "Panchagarh", lat: 26.3411, lng: 88.5541 },
  { code: "rangpur", bn: "রংপুর", en: "Rangpur", lat: 25.7466, lng: 89.2517 },
  { code: "thakurgaon", bn: "ঠাকুরগাঁও", en: "Thakurgaon", lat: 26.0336, lng: 88.4616 },
  // Mymensingh Division
  { code: "jamalpur", bn: "জামালপুর", en: "Jamalpur", lat: 24.9375, lng: 89.9372 },
  { code: "mymensingh", bn: "ময়মনসিংহ", en: "Mymensingh", lat: 24.7471, lng: 90.4203 },
  { code: "netrokona", bn: "নেত্রকোণা", en: "Netrokona", lat: 24.8703, lng: 90.7273 },
  { code: "sherpur", bn: "শেরপুর", en: "Sherpur", lat: 25.0204, lng: 90.0152 },
];

export function getDistrict(code: string): District | undefined {
  return DISTRICTS.find((d) => d.code === code);
}

export function districtLabel(code: string, locale: "bn" | "en"): string {
  const d = getDistrict(code);
  if (!d) return code;
  return locale === "bn" ? d.bn : d.en;
}
