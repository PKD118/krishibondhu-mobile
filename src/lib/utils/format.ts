/**
 * Display-time formatters: BDT currency, Bangla numerals, dates.
 */
import { format as fmt } from "date-fns";
import { bn as bnLocale } from "date-fns/locale";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

/** Format BDT with optional Bangla numerals. */
export function formatPrice(amount: number, locale: "bn" | "en" = "en"): string {
  const rounded = Math.round(amount);
  const grouped = rounded.toLocaleString("en-IN");
  const digits = locale === "bn" ? toBnDigits(grouped) : grouped;
  return `৳ ${digits}`;
}

export function formatNumber(n: number, locale: "bn" | "en" = "en"): string {
  const grouped = n.toLocaleString("en-IN");
  return locale === "bn" ? toBnDigits(grouped) : grouped;
}

export function formatDate(timestampMs: number, locale: "bn" | "en" = "en"): string {
  const d = new Date(timestampMs);
  return locale === "bn"
    ? fmt(d, "d MMMM, yyyy", { locale: bnLocale })
    : fmt(d, "MMM d, yyyy");
}

export function formatDateTime(timestampMs: number, locale: "bn" | "en" = "en"): string {
  const d = new Date(timestampMs);
  return locale === "bn"
    ? fmt(d, "d MMM, yyyy 'at' h:mm a", { locale: bnLocale })
    : fmt(d, "MMM d, yyyy 'at' h:mm a");
}
