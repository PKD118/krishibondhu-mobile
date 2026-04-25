/**
 * Auth helper hooks — used by screens.
 *
 * useAuth(): pulls status + appUser
 * useSignIn(): phone-or-email sign-in (synthetic email transform)
 * useSignUp(): creates Firebase user + writes /users/{uid} profile doc
 * useAdminSignIn(): email + password + whitelist gate
 */
import { useCallback } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { phoneToEmail, formatPhone, normalizePhone } from "@/lib/auth/phoneEmail";
import { isAdminEmail } from "@/lib/auth/admins";
import { useAuthStore } from "@/lib/auth/store";
import type { AppUser, UserRole } from "@/types/user";

export function useAuth() {
  const { status, appUser, fbUser, pendingRole, signOut } = useAuthStore();
  return { status, appUser, fbUser, pendingRole, signOut };
}

export type AuthMode = "phone" | "email";

export interface SignInArgs {
  mode: AuthMode;
  identifier: string;
  password: string;
}

export interface SignUpArgs extends SignInArgs {
  displayName: string;
  district: string;
  role: Extract<UserRole, "buyer" | "seller">;
}

function toFirebaseEmail(mode: AuthMode, identifier: string): string {
  return mode === "phone" ? phoneToEmail(identifier) : identifier.trim().toLowerCase();
}

export function useSignIn() {
  return useCallback(async ({ mode, identifier, password }: SignInArgs) => {
    const email = toFirebaseEmail(mode, identifier);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }, []);
}

export function useSignUp() {
  const setAppUser = useAuthStore((s) => s.setAppUser);
  const setPendingRole = useAuthStore((s) => s.setPendingRole);

  return useCallback(
    async ({ mode, identifier, password, displayName, district, role }: SignUpArgs) => {
      const email = toFirebaseEmail(mode, identifier);
      setPendingRole(role);
      const cred = await createUserWithEmailAndPassword(auth, email, password);

      const profile: AppUser = {
        uid: cred.user.uid,
        role,
        phone: mode === "phone" ? `+${normalizePhone(identifier)}` : null,
        email: mode === "email" ? identifier.trim().toLowerCase() : null,
        displayName: displayName.trim(),
        district,
        avatarUrl: null,
        createdAt: Date.now(),
      };

      await setDoc(doc(db, "users", cred.user.uid), {
        ...profile,
        createdAt: serverTimestamp(),
      });

      setAppUser(profile);
      setPendingRole(null);
      return profile;
    },
    [setAppUser, setPendingRole]
  );
}

export class UnauthorizedAdminError extends Error {
  constructor() {
    super("Unauthorized admin email");
    this.name = "UnauthorizedAdminError";
  }
}

export function useAdminSignIn() {
  const setAppUser = useAuthStore((s) => s.setAppUser);

  return useCallback(async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (!isAdminEmail(normalized)) {
      throw new UnauthorizedAdminError();
    }
    const cred = await signInWithEmailAndPassword(auth, normalized, password);
    // Re-check after auth in case the email differs from the typed value.
    if (!isAdminEmail(cred.user.email)) {
      await fbSignOut(auth);
      throw new UnauthorizedAdminError();
    }

    const userRef = doc(db, "users", cred.user.uid);
    const snap = await getDoc(userRef);
    let profile: AppUser;
    if (snap.exists()) {
      const raw = snap.data() as AppUser & { createdAt?: unknown };
      const createdAtMs =
        typeof raw.createdAt === "number"
          ? raw.createdAt
          : raw.createdAt && typeof (raw.createdAt as { toMillis?: () => number }).toMillis === "function"
            ? (raw.createdAt as { toMillis: () => number }).toMillis()
            : Date.now();
      profile = { ...raw, uid: cred.user.uid, createdAt: createdAtMs };
      // Ensure role is admin (in case this email had a stale buyer/seller row).
      if (profile.role !== "admin") {
        await setDoc(userRef, { ...profile, role: "admin" }, { merge: true });
        profile = { ...profile, role: "admin" };
      }
    } else {
      profile = {
        uid: cred.user.uid,
        role: "admin",
        phone: null,
        email: normalized,
        displayName: normalized.split("@")[0] ?? "Admin",
        district: "dhaka",
        avatarUrl: null,
        createdAt: Date.now(),
      };
      await setDoc(userRef, { ...profile, createdAt: serverTimestamp() });
    }
    setAppUser(profile);
    return profile;
  }, [setAppUser]);
}

/** Translate caught Firebase errors → i18n keys for surface in UI. */
export function authErrorKey(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  if (err instanceof UnauthorizedAdminError) return "auth.errors.unauthorizedAdmin";
  if (code === "auth/email-already-in-use") return "auth.errors.duplicate";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "auth.errors.invalidCredentials";
  }
  if (code === "auth/network-request-failed") return "auth.errors.network";
  return "auth.errors.generic";
}

export { formatPhone };
