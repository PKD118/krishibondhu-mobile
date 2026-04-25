/**
 * Order queries + mutations.
 *
 * Index requirements:
 *  - orders: buyerId + createdAt desc
 *  - orders: sellerId + status + createdAt desc
 */
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import type { Order, OrderStatus } from "@/types/order";

const COL = "orders";

function rowToOrder(id: string, raw: Record<string, unknown>): Order {
  return {
    id,
    buyerId: String(raw.buyerId ?? ""),
    buyerName: String(raw.buyerName ?? ""),
    sellerId: String(raw.sellerId ?? ""),
    sellerName: String(raw.sellerName ?? ""),
    productId: String(raw.productId ?? ""),
    productName: (raw.productName as Order["productName"]) ?? { bn: "", en: "" },
    productImage: String(raw.productImage ?? ""),
    pricePerUnit: Number(raw.pricePerUnit ?? 0),
    unit: (raw.unit as Order["unit"]) ?? "kg",
    quantity: Number(raw.quantity ?? 0),
    totalPrice: Number(raw.totalPrice ?? 0),
    deliveryAddress: (raw.deliveryAddress as Order["deliveryAddress"]) ?? {
      line1: "",
      district: "",
      phone: "",
    },
    status: (raw.status as OrderStatus) ?? "pending",
    paymentMethod: "cod",
    createdAt: tsToMillis(raw.createdAt),
    statusUpdatedAt: tsToMillis(raw.statusUpdatedAt ?? raw.createdAt),
  };
}

function tsToMillis(v: unknown): number {
  if (!v) return 0;
  if (typeof v === "number") return v;
  if (typeof (v as { toMillis?: () => number })?.toMillis === "function") {
    return (v as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function useBuyerOrders(buyerId: string | undefined) {
  return useQuery({
    queryKey: ["buyerOrders", buyerId],
    queryFn: async () => {
      if (!buyerId) return [];
      const snap = await getDocs(
        query(collection(db, COL), where("buyerId", "==", buyerId), orderBy("createdAt", "desc"))
      );
      return snap.docs.map((d) => rowToOrder(d.id, d.data()));
    },
    enabled: !!buyerId,
  });
}

export function useSellerOrders(sellerId: string | undefined, status?: OrderStatus | "all") {
  return useQuery({
    queryKey: ["sellerOrders", sellerId, status ?? "all"],
    queryFn: async () => {
      if (!sellerId) return [];
      const constraints = [where("sellerId", "==", sellerId)];
      if (status && status !== "all") {
        constraints.push(where("status", "==", status));
      }
      const snap = await getDocs(
        query(collection(db, COL), ...constraints, orderBy("createdAt", "desc"))
      );
      return snap.docs.map((d) => rowToOrder(d.id, d.data()));
    },
    enabled: !!sellerId,
  });
}

/**
 * Admin-only — fetch every order, optionally filtered by status.
 * No buyer/seller scoping. Cached briefly because this can grow large.
 */
export function useAllOrders(status?: OrderStatus | "all") {
  return useQuery({
    queryKey: ["allOrders", status ?? "all"],
    queryFn: async () => {
      const constraints = [];
      if (status && status !== "all") {
        constraints.push(where("status", "==", status));
      }
      const snap = await getDocs(
        query(collection(db, COL), ...constraints, orderBy("createdAt", "desc"))
      );
      return snap.docs.map((d) => rowToOrder(d.id, d.data()));
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      if (!id) return null;
      const snap = await getDoc(doc(db, COL, id));
      if (!snap.exists()) return null;
      return rowToOrder(snap.id, snap.data());
    },
    enabled: !!id,
  });
}

export type PlaceOrderInput = Omit<Order, "id" | "createdAt" | "statusUpdatedAt" | "status" | "paymentMethod">;

export function usePlaceOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: PlaceOrderInput) => {
      const ref = await addDoc(collection(db, COL), {
        ...input,
        status: "pending" satisfies OrderStatus,
        paymentMethod: "cod",
        createdAt: serverTimestamp(),
        statusUpdatedAt: serverTimestamp(),
      });
      return ref.id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["buyerOrders"] });
      qc.invalidateQueries({ queryKey: ["sellerOrders"] });
      qc.invalidateQueries({ queryKey: ["adminMeta"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      await updateDoc(doc(db, COL, id), { status, statusUpdatedAt: serverTimestamp() });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["sellerOrders"] });
      qc.invalidateQueries({ queryKey: ["buyerOrders"] });
      qc.invalidateQueries({ queryKey: ["order", vars.id] });
      qc.invalidateQueries({ queryKey: ["adminMeta"] });
    },
  });
}
