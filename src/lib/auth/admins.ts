/**
 * Admin email allowlist. Only these emails are recognized as admins after
 * a successful Firebase Auth sign-in. Mismatched emails are signed out
 * immediately and shown "অননুমোদিত ইমেইল".
 *
 * To add a new admin:
 * 1. Append the email here (lowercase).
 * 2. Provision a Firebase Auth user via the Firebase Console (Email/Password).
 * 3. The first time they sign in, the app writes users/{uid}.role = "admin"
 *    so Firestore rules `get()` checks pass.
 */
export const ADMIN_EMAILS = [
  "pkdasbiduyt@gmail.com",
  "soyebemon3666@gmail.com",
] as const;

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && (ADMIN_EMAILS as readonly string[]).includes(email.toLowerCase());
}
