import type { ProductCategory } from "@/types/product";

export interface CategoryDef {
  code: ProductCategory;
  bn: string;
  en: string;
  /** Lucide icon name — resolved in CategoryChips. */
  icon: string;
}

export const CATEGORIES: CategoryDef[] = [
  { code: "rice",       bn: "ধান",         en: "Rice",        icon: "Wheat" },
  { code: "vegetables", bn: "সবজি",        en: "Vegetables",  icon: "Carrot" },
  { code: "fruits",     bn: "ফল",          en: "Fruits",      icon: "Apple" },
  { code: "fish",       bn: "মাছ",         en: "Fish",        icon: "Fish" },
  { code: "dairy",      bn: "দুগ্ধ",        en: "Dairy",       icon: "Milk" },
  { code: "spices",     bn: "মসলা",        en: "Spices",      icon: "Flame" },
  { code: "poultry",    bn: "হাঁস-মুরগি",   en: "Poultry",     icon: "Bird" },
  { code: "fertilizer", bn: "সার",         en: "Fertilizer",  icon: "Sprout" },
];

export function getCategory(code: ProductCategory): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.code === code);
}

export function categoryLabel(code: ProductCategory, locale: "bn" | "en"): string {
  const c = getCategory(code);
  if (!c) return code;
  return locale === "bn" ? c.bn : c.en;
}

export const UNIT_LABELS: Record<string, { bn: string; en: string }> = {
  kg:     { bn: "কেজি",  en: "kg" },
  litre:  { bn: "লিটার", en: "L" },
  piece:  { bn: "টি",    en: "pc" },
  dozen:  { bn: "ডজন",   en: "dz" },
  bundle: { bn: "আঁটি",  en: "bdl" },
};
