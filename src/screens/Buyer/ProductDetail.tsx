import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { ChevronLeft, MapPin, User, Package } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProductGallery } from "@/components/features/ProductGallery";
import { WeatherWidget } from "@/components/features/WeatherWidget";
import { WikipediaLink } from "@/components/features/WikipediaLink";
import { useProduct } from "@/lib/queries/products";
import { useLocaleStore, t, pickLang } from "@/lib/i18n";
import { categoryLabel, UNIT_LABELS } from "@/lib/data/categories";
import { districtLabel } from "@/lib/data/districts";
import { formatPrice, formatNumber } from "@/lib/utils/format";
import { colors } from "@/design/tokens";

export interface BuyerProductDetailProps {
  productId: string;
  onBack: () => void;
  onPlaceOrder: (productId: string) => void;
}

export function BuyerProductDetailScreen({ productId, onBack, onPlaceOrder }: BuyerProductDetailProps) {
  const { data: product, isLoading } = useProduct(productId);
  const locale = useLocaleStore((s) => s.locale);

  if (isLoading || !product) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      </Screen>
    );
  }

  const outOfStock = product.quantityAvailable === 0;
  const unitLbl = UNIT_LABELS[product.unit]?.[locale] ?? product.unit;

  return (
    <Screen edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View className="relative">
          <ProductGallery images={product.images} />
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            className="absolute left-4 top-4 h-10 w-10 items-center justify-center rounded-full bg-paper/90"
            style={{ shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }}
          >
            <ChevronLeft size={22} color={colors.forest} />
          </Pressable>
        </View>

        <View className="px-5 pt-5">
          <Badge label={categoryLabel(product.category, locale)} tone="info" />
          <Display className="mt-2 text-harvest" style={{ fontSize: 26, lineHeight: 32 }}>
            {pickLang(product.name, locale)}
          </Display>

          <View className="mt-2 flex-row items-baseline gap-2">
            <Text weight="bold" forceLatin className="text-3xl text-forest">
              {formatPrice(product.pricePerUnit, locale)}
            </Text>
            <Text weight="medium" className="text-sm text-forest-70">/ {unitLbl}</Text>
          </View>

          <View className="mt-3 flex-row items-center gap-3">
            <View className="flex-row items-center gap-1">
              <Package size={14} color={colors.forest70} />
              <Text className="text-sm text-forest-70">
                {outOfStock
                  ? t("buyer.product.outOfStock")
                  : `${formatNumber(product.quantityAvailable, locale)} ${unitLbl} ${t("buyer.product.available")}`}
              </Text>
            </View>
          </View>

          <Card className="mt-5 gap-2">
            <View className="flex-row items-center gap-2">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-harvest/10">
                <User size={16} color={colors.harvest} />
              </View>
              <View>
                <Text weight="semibold" className="text-sm text-forest">
                  {product.sellerName}
                </Text>
                <View className="flex-row items-center gap-1">
                  <MapPin size={11} color={colors.forest70} />
                  <Text className="text-xs text-forest-70">
                    {districtLabel(product.sellerDistrict, locale)}
                  </Text>
                </View>
              </View>
            </View>
          </Card>

          {product.description.bn || product.description.en ? (
            <View className="mt-4">
              <Text weight="semibold" className="text-base text-forest">
                {locale === "bn" ? "বিবরণ" : "Description"}
              </Text>
              <Text className="mt-1 text-sm text-forest-70" style={{ lineHeight: locale === "bn" ? 26 : 22 }}>
                {pickLang(product.description, locale)}
              </Text>
            </View>
          ) : null}

          {product.category === "fertilizer" ? (
            <View className="mt-4">
              <WikipediaLink name={product.name} />
            </View>
          ) : null}

          <View className="mt-5">
            <WeatherWidget districtCode={product.sellerDistrict} />
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-hairline bg-paper px-5 pb-6 pt-4">
        <Button
          label={outOfStock ? t("buyer.product.outOfStock") : t("buyer.product.placeOrder")}
          disabled={outOfStock}
          onPress={() => onPlaceOrder(productId)}
        />
      </View>
    </Screen>
  );
}
