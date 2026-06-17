import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { MapPin } from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { Badge } from "@/components/ui/Badge";
import { colors } from "@/design/tokens";
import type { Product } from "@/types/product";
import { pickLang, useLocaleStore, t } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils/format";
import { districtLabel } from "@/lib/data/districts";
import { UNIT_LABELS } from "@/lib/data/categories";

const FALLBACK_BG = "#F5EFDC";

export function ProductCard({
  product,
  onPress,
}: {
  product: Product;
  onPress: () => void;
}) {
  const locale = useLocaleStore((s) => s.locale);
  const cover = product.images[0];
  const unitLbl = UNIT_LABELS[product.unit]?.[locale] ?? product.unit;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="w-full">
      <Card className="p-3">
        <View
          className="overflow-hidden rounded-xl"
          style={{ aspectRatio: 1, backgroundColor: FALLBACK_BG }}
        >
          {cover ? (
            <Image
              source={{ uri: cover }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={200}
            />
          ) : null}
        </View>
        <View className="mt-3 gap-1">
          <Text weight="semibold" numberOfLines={1} className="text-base text-forest">
            {pickLang(product.name, locale)}
          </Text>
          <View className="flex-row items-center gap-1">
            <MapPin size={11} color={colors.forest70} />
            <Text className="text-xs text-forest-70" numberOfLines={1}>
              {districtLabel(product.sellerDistrict, locale)}
            </Text>
          </View>
          <View className="mt-1 flex-row items-baseline justify-between">
            <View className="flex-row items-baseline gap-1">
              <Text weight="bold" forceLatin className="text-lg text-harvest">
                {formatPrice(product.pricePerUnit, locale)}
              </Text>
              <Text className="text-xs text-forest-70">/ {unitLbl}</Text>
            </View>
            {product.quantityAvailable === 0 ? (
              <Badge label={t("buyer.product.outOfStockShort")} tone="destructive" />
            ) : null}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
