/**
 * Product queries + mutations.
 *
 * Index requirements (firestore.indexes.json):
 *  - products: category + createdAt desc
 *  - products: category + pricePerUnit asc
 *  - products: sellerId + createdAt desc
 */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type QueryConstraint,
} from "firebase/firestore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import type { Product, ProductCategory } from "@/types/product";

const COL = "products";

function rowToProduct(id: string, raw: Record<string, unknown>): Product {
  return {
    id,
    sellerId: String(raw.sellerId ?? ""),
    sellerName: String(raw.sellerName ?? ""),
    sellerDistrict: String(raw.sellerDistrict ?? ""),
    name: (raw.name as Product["name"]) ?? { bn: "", en: "" },
    description: (raw.description as Product["description"]) ?? { bn: "", en: "" },
    category: (raw.category as ProductCategory) ?? "vegetables",
    pricePerUnit: Number(raw.pricePerUnit ?? 0),
    unit: (raw.unit as Product["unit"]) ?? "kg",
    quantityAvailable: Number(raw.quantityAvailable ?? 0),
    images: Array.isArray(raw.images) ? (raw.images as string[]) : [],
    status: (raw.status as Product["status"]) ?? "active",
    createdAt: tsToMillis(raw.createdAt),
    updatedAt: tsToMillis(raw.updatedAt ?? raw.createdAt),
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

export type ProductSort = "newest" | "priceAsc" | "priceDesc";

export interface ProductListFilters {
  category?: ProductCategory | "all";
  search?: string;
  sort?: ProductSort;
  district?: string;
}

async function fetchProducts(filters: ProductListFilters): Promise<Product[]> {
  const constraints: QueryConstraint[] = [where("status", "==", "active")];
  if (filters.category && filters.category !== "all") {
    constraints.push(where("category", "==", filters.category));
  }
  if (filters.district) {
    constraints.push(where("sellerDistrict", "==", filters.district));
  }
  switch (filters.sort) {
    case "priceAsc":
      constraints.push(orderBy("pricePerUnit", "asc"));
      break;
    case "priceDesc":
      constraints.push(orderBy("pricePerUnit", "desc"));
      break;
    default:
      constraints.push(orderBy("createdAt", "desc"));
  }
  const snap = await getDocs(query(collection(db, COL), ...constraints));
  let rows = snap.docs.map((d) => rowToProduct(d.id, d.data()));

  if (filters.search?.trim()) {
    const needle = filters.search.trim().toLowerCase();
    rows = rows.filter((p) =>
      p.name.bn.toLowerCase().includes(needle) ||
      p.name.en.toLowerCase().includes(needle) ||
      p.sellerName.toLowerCase().includes(needle)
    );
  }
  return rows;
}

export function useProductList(filters: ProductListFilters) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: () => fetchProducts(filters),
    staleTime: 1000 * 60,
  });
}

async function fetchProduct(id: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) return null;
  return rowToProduct(snap.id, snap.data());
}

export function useProduct(id: string | undefined) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => (id ? fetchProduct(id) : Promise.resolve(null)),
    enabled: !!id,
  });
}

async function fetchSellerProducts(sellerId: string): Promise<Product[]> {
  const snap = await getDocs(
    query(collection(db, COL), where("sellerId", "==", sellerId), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => rowToProduct(d.id, d.data()));
}

export function useSellerProducts(sellerId: string | undefined) {
  return useQuery({
    queryKey: ["sellerProducts", sellerId],
    queryFn: () => (sellerId ? fetchSellerProducts(sellerId) : Promise.resolve([])),
    enabled: !!sellerId,
  });
}

export type CreateProductInput = Omit<Product, "id" | "createdAt" | "updatedAt">;

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateProductInput) => {
      const ref = await addDoc(collection(db, COL), {
        ...input,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return ref.id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["sellerProducts"] });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Product> }) => {
      await updateDoc(doc(db, COL, id), { ...patch, updatedAt: serverTimestamp() });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["sellerProducts"] });
      qc.invalidateQueries({ queryKey: ["product", vars.id] });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await deleteDoc(doc(db, COL, id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["sellerProducts"] });
    },
  });
}

export const __test = { rowToProduct, setDoc };
