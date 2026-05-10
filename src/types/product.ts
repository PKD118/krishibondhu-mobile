export type ProductCategory =
  | "rice"
  | "vegetables"
  | "fruits"
  | "fish"
  | "dairy"
  | "spices"
  | "poultry"
  | "fertilizer";

export type ProductUnit = "kg" | "litre" | "piece" | "dozen" | "bundle";

export type ProductStatus = "active" | "sold_out" | "draft";

export interface Bilingual {
  bn: string;
  en: string;
}

export interface Product {
  id: string;
  sellerId: string;
  /** Snapshot of seller's display name for grid rendering without joins. */
  sellerName: string;
  sellerDistrict: string;
  name: Bilingual;
  description: Bilingual;
  category: ProductCategory;
  pricePerUnit: number; // BDT
  unit: ProductUnit;
  quantityAvailable: number;
  /** ≤ 5 base64 data URIs ("data:image/jpeg;base64,..."). Compressed ≤ 150 KB each. */
  images: string[];
  status: ProductStatus;
  createdAt: number;
  updatedAt: number;
}
