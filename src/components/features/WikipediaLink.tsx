/**
 * Wikipedia external redirect for fertilizer products.
 *
 * Always opens en.wikipedia.org (richer encyclopedia coverage than bn.wikipedia.org).
 * Uses Linking.openURL — leaves the app and opens the system browser. Deliberately
 * NOT expo-web-browser, which would render an in-app browser tab.
 */
import { Linking, Pressable, View } from "react-native";
import { BookOpen, ExternalLink } from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { t } from "@/lib/i18n";
import { colors } from "@/design/tokens";
import type { Bilingual } from "@/types/product";

export interface TWikipediaLink {
  name: Bilingual;
}

export function WikipediaLink({ name }: TWikipediaLink) {
  const query = (name.en || name.bn || "Fertilizer").trim();
  const url = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`;

  async function open() {
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.warn("[WikipediaLink] failed to open URL", url, err);
    }
  }

  return (
    <Pressable accessibilityRole="link" accessibilityLabel={t("buyer.product.wikipedia")} onPress={open}>
      <Card className="flex-row items-center gap-3">
        <View className="h-9 w-9 items-center justify-center rounded-full bg-harvest/10">
          <BookOpen size={18} color={colors.harvest} />
        </View>
        <View className="flex-1">
          <Text weight="semibold" className="text-sm text-forest">
            {t("buyer.product.wikipedia")}
          </Text>
          <Text className="text-xs text-forest-70">
            {t("buyer.product.wikipediaSubtitle")}
          </Text>
        </View>
        <ExternalLink size={16} color={colors.forest70} />
      </Card>
    </Pressable>
  );
}
