export type UserRole = "buyer" | "seller" | "admin";

export interface AppUser {
  uid: string;
  role: UserRole;
  /** "+8801712345678" for synthetic-email accounts; null for real-email accounts. */
  phone: string | null;
  /** Real email (admins, sellers/buyers who chose email signup); null for phone-only. */
  email: string | null;
  displayName: string;
  /** District code from districts.ts (e.g. "dhaka"). */
  district: string;
  avatarUrl: string | null;
  createdAt: number; // ms
}
