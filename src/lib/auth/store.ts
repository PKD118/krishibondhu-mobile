/**
 * Zustand auth store — observes Firebase Auth + caches the user's Firestore
 * profile (role, district, etc). Provides `status` for the navigator's
 * splash/auth/role gates.
 */
import { create } from "zustand";
import {
  onAuthStateChanged,
  signOut as fbSignOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { AppUser, UserRole } from "@/types/user";

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  status: AuthStatus;
  fbUser: FirebaseUser | null;
  appUser: AppUser | null;
  /** Set during signup so the navigator can route before the Firestore doc exists. */
  pendingRole: UserRole | null;
  initialize: () => () => void; // returns unsubscribe
  setAppUser: (u: AppUser | null) => void;
  setPendingRole: (r: UserRole | null) => void;
  signOut: () => Promise<void>;
}

/** Convert a Firestore Timestamp / number / undefined to epoch millis. */
function tsToMillis(v: unknown): number {
  if (typeof v === "number") return v;
  if (v && typeof (v as { toMillis?: () => number }).toMillis === "function") {
    return (v as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: "idle",
  fbUser: null,
  appUser: null,
  pendingRole: null,

  setAppUser: (u) =>
    set({
      appUser: u,
      status: u ? "authenticated" : get().fbUser ? "loading" : "unauthenticated",
    }),

  setPendingRole: (r) => set({ pendingRole: r }),

  signOut: async () => {
    await fbSignOut(auth);
    set({ appUser: null, fbUser: null, pendingRole: null, status: "unauthenticated" });
  },

  initialize: () => {
    set({ status: "loading" });
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        set({ fbUser: null, appUser: null, status: "unauthenticated" });
        return;
      }
      set({ fbUser, status: "loading" });
      try {
        const snap = await getDoc(doc(db, "users", fbUser.uid));
        if (snap.exists()) {
          const data = snap.data() as AppUser & { createdAt?: unknown };
          const createdAt = tsToMillis(data.createdAt);
          set({
            appUser: { ...data, uid: fbUser.uid, createdAt },
            status: "authenticated",
          });
        } else {
          // Firestore profile not yet written (mid-signup) — keep loading.
          set({ appUser: null, status: "loading" });
        }
      } catch (err) {
        console.warn("[auth] failed to read user doc", err);
        set({ appUser: null, status: "loading" });
      }
    });
    return unsub;
  },
}));
