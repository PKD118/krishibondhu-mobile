import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import { useQuery } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import type { AppUser } from "@/types/user";

function rowToUser(id: string, raw: Record<string, unknown>): AppUser {
  return {
    uid: id,
    role: (raw.role as AppUser["role"]) ?? "buyer",
    phone: (raw.phone as string | null) ?? null,
    email: (raw.email as string | null) ?? null,
    displayName: String(raw.displayName ?? ""),
    district: String(raw.district ?? ""),
    avatarUrl: (raw.avatarUrl as string | null) ?? null,
    createdAt:
      typeof (raw.createdAt as { toMillis?: () => number })?.toMillis === "function"
        ? (raw.createdAt as { toMillis: () => number }).toMillis()
        : Number(raw.createdAt ?? 0),
  };
}

export function useUserDoc(uid: string | undefined) {
  return useQuery({
    queryKey: ["user", uid],
    queryFn: async () => {
      if (!uid) return null;
      const snap = await getDoc(doc(db, "users", uid));
      if (!snap.exists()) return null;
      return rowToUser(snap.id, snap.data());
    },
    enabled: !!uid,
  });
}

export function useAllUsers() {
  return useQuery({
    queryKey: ["users", "all"],
    queryFn: async () => {
      const snap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
      return snap.docs.map((d) => rowToUser(d.id, d.data()));
    },
    staleTime: 1000 * 60 * 2,
  });
}
