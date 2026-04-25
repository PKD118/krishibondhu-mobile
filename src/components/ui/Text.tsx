/**
 * Locale-aware Text — auto-picks Hind Siliguri for Bangla and Plus Jakarta Sans
 * for English / mixed content. Use `weight` instead of font-* utility classes.
 *
 * Use <Display> for DM Serif headings.
 */
import { Text as RNText, type TextProps } from "react-native";
import { useLocaleStore } from "@/lib/i18n";

type Weight = "regular" | "medium" | "semibold" | "bold";

export interface TText extends TextProps {
  className?: string;
  weight?: Weight;
  /** Force a font family (e.g. for the wordmark). */
  serif?: boolean;
  /** Treat as English regardless of locale (e.g. for ৳ amounts). */
  forceLatin?: boolean;
}

export function Text({
  className = "",
  weight = "regular",
  serif = false,
  forceLatin = false,
  style,
  children,
  ...rest
}: TText) {
  const locale = useLocaleStore((s) => s.locale);
  const isBn = !forceLatin && locale === "bn";
  const family = serif
    ? "DMSerif"
    : isBn
      ? weightToBn(weight)
      : weightToJakarta(weight);
  const lineHeightStyle = isBn ? { lineHeight: undefined as number | undefined } : undefined;
  return (
    <RNText
      className={`text-forest ${className}`}
      style={[{ fontFamily: family }, lineHeightStyle, style]}
      {...rest}
    >
      {children}
    </RNText>
  );
}

export function Display({
  className = "",
  style,
  children,
  ...rest
}: TextProps & { className?: string }) {
  return (
    <RNText
      className={`text-forest ${className}`}
      style={[{ fontFamily: "DMSerif" }, style]}
      {...rest}
    >
      {children}
    </RNText>
  );
}

function weightToJakarta(w: Weight): string {
  switch (w) {
    case "medium": return "JakartaSans-Medium";
    case "semibold": return "JakartaSans-SemiBold";
    case "bold": return "JakartaSans-Bold";
    default: return "JakartaSans";
  }
}
function weightToBn(w: Weight): string {
  switch (w) {
    case "medium": return "HindSiliguri-Medium";
    case "semibold": return "HindSiliguri-SemiBold";
    case "bold": return "HindSiliguri-Bold";
    default: return "HindSiliguri";
  }
}
