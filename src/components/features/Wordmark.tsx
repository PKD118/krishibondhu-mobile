/**
 * "কৃষিবন্ধু" wordmark — DM Serif, harvest green, with sprout glyph.
 *
 * `size="hero"` is for splash/onboarding; `size="md"` for screen headers.
 */
import { View } from "react-native";
import { Display, Text } from "@/components/ui/Text";
import { SproutMark } from "./SproutMark";
import { useLocaleStore, t } from "@/lib/i18n";

export function Wordmark({
  size = "md",
  showTagline = false,
}: {
  size?: "hero" | "md" | "sm";
  showTagline?: boolean;
}) {
  // Subscribe to the locale so t() re-resolves on EN/BN toggle, even on the
  // many screens whose parent doesn't itself subscribe to the store.
  useLocaleStore((s) => s.locale);
  const sproutSize = size === "hero" ? 44 : size === "md" ? 24 : 18;
  const fontSize = size === "hero" ? 44 : size === "md" ? 22 : 18;
  return (
    <View className="items-center">
      <View className="flex-row items-center gap-2">
        <SproutMark size={sproutSize} />
        <Display
          className="text-harvest"
          style={{ fontSize, lineHeight: fontSize * 1.1 }}
        >
          {t("app.name")}
        </Display>
      </View>
      {showTagline ? (
        <Text className="mt-2 text-amber" weight="medium">
          {t("app.tagline")}
        </Text>
      ) : null}
    </View>
  );
}
