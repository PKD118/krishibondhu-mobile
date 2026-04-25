import type { Bilingual, ProductUnit } from "./product";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface DeliveryAddress {
  line1: string;
  district: string;
  phone: string;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  productId: string;
  productName: Bilingual;
  /** Snapshot of first product image (base64 data URI). */
  productImage: string;
  pricePerUnit: number;
  unit: ProductUnit;
  quantity: number;
  totalPrice: number;
  deliveryAddress: DeliveryAddress;
  status: OrderStatus;
  paymentMethod: "cod";
  createdAt: number;
  statusUpdatedAt: number;
}
