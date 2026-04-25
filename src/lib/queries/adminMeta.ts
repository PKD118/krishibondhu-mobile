/**
 * Admin KPI aggregates — computed on read because Spark plan blocks
 * Cloud Functions (which is how we'd normally keep an admin_meta doc fresh).
 *
 * - totalUsers/totalProducts/totalOrders → getCountFromServer (cheap, single read each)
 * - totalRevenue → query orders where status == "delivered", client-side sum
 *
 * Cached 5 min via TanStack Query. OK up to ~10K orders.
 */
import { collection, getCountFromServer, getDocs, query, where } from "firebase/firestore";
import { useQuery } from "@tanstack/react-query";
import { db } from "@/lib/firebase";

export interface AdminKpis {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

async function fetchAdminKpis(): Promise<AdminKpis> {
  const [usersCount, productsCount, ordersCount, deliveredSnap] = await Promise.all([
    getCountFromServer(collection(db, "users")),
    getCountFromServer(collection(db, "products")),
    getCountFromServer(collection(db, "orders")),
    getDocs(query(collection(db, "orders"), where("status", "==", "delivered"))),
  ]);

  let totalRevenue = 0;
  deliveredSnap.forEach((d) => {
    totalRevenue += Number((d.data() as { totalPrice?: number }).totalPrice ?? 0);
  });

  return {
    totalUsers: usersCount.data().count,
    totalProducts: productsCount.data().count,
    totalOrders: ordersCount.data().count,
    totalRevenue,
  };
}

export function useAdminKpis() {
  return useQuery({
    queryKey: ["adminMeta", "kpis"],
    queryFn: fetchAdminKpis,
    staleTime: 1000 * 60 * 5,
  });
}
