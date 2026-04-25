/**
 * Synthetic-email transformation for phone-based signup/login.
 *
 * Firebase Auth Email/Password is the only enabled provider on Spark.
 * To support "+880 1712345678" as an identifier, we map it to a unique
 * email under a private domain we don't actually receive mail on.
 *
 * "+8801712345678" → "8801712345678@krishibondhu.local"
 *
 * Firebase enforces uniqueness on the email column → duplicates are caught
 * with `auth/email-already-in-use`.
 */
export const SYNTH_DOMAIN = "krishibondhu.local";

/** Strip non-digits, drop leading zeros, prepend country code if missing. */
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "").replace(/^0+/, "");
  return digits.startsWith("880") ? digits : `880${digits}`;
}

export function phoneToEmail(phone: string): string {
  return `${normalizePhone(phone)}@${SYNTH_DOMAIN}`;
}

/** "8801712345678" → "+8801712345678" for display. */
export function formatPhone(phone: string): string {
  const digits = normalizePhone(phone);
  return `+${digits}`;
}

export function isSyntheticEmail(email: string | null | undefined): boolean {
  return !!email && email.endsWith(`@${SYNTH_DOMAIN}`);
}

/** Bangladesh mobile numbers: 10–13 digits ending in 10-digit subscriber number. */
export function isValidBdPhone(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  // Accept 10 (10-digit local), 11 (with leading 0), or 13 (with 880 country code).
  if (digits.length === 10) return /^1[3-9]\d{8}$/.test(digits);
  if (digits.length === 11) return /^01[3-9]\d{8}$/.test(digits);
  if (digits.length === 13) return /^8801[3-9]\d{8}$/.test(digits);
  return false;
}
