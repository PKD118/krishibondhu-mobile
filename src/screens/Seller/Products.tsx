import { ActivityIndicator, Alert, FlatList, Pressable, View } from "react-native";
import { Image } from "expo-image";
import { Plus, Pencil, Trash2 } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { useSellerProducts, useDeleteProduct } from "@/lib/queries/products";
import { useAuth } from "@/lib/auth/hooks";
import { useLocaleStore, t, pickLang } from "@/lib/i18n";
import { formatPrice, formatNumber } from "@/lib/utils/format";
import { categoryLabel, UNIT_LABELS } from "@/lib/data/categories";
import { colors } from "@/design/tokens";
import type { Product } from "@/types/product";

export interface SellerProductsProps {
  onAdd: () => void;
  onEdit: (productId: string) => void;
}

export function SellerProductsScreen({ onAdd, onEdit }: SellerProductsProps) {
  const { appUser } = useAuth();
  const { data, isLoading, refetch, isRefetching } = useSellerProducts(appUser?.uid);
  const remove = useDeleteProduct();
  const locale = useLocaleStore((s) => s.locale);

  function confirmDelete(productId: string) {
    Alert.alert(t("seller.products.deleteConfirm"), undefined, [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: () =>
          remove
            .mutateAsync(productId)
            .catch((e) => Alert.alert(t("common.error"), String(e?.message ?? e))),
      },
    ]);
  }

  return (
    <Screen>
      <View className="px-5 pb-2 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
        <View className="mt-3 flex-row items-end justify-between gap-3">
          <Display className="flex-1 text-harvest" style={{ fontSize: 26 }}>
            {t("seller.products.title")}
          </Display>
          <Button
            label={t("seller.products.addCta")}
            size="md"
            fullWidth={false}
            onPress={onAdd}
            leadingIcon={<Plus size={16} color={colors.forest} />}
          />
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      ) : !data || data.length === 0 ? (
        <View className="flex-1">
          <EmptyState title={t("seller.products.empty")} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24, gap: 10 }}
          onRefresh={refetch}
          refreshing={isRefetching}
          renderItem={({ item }) => (
            <Row product={item} onEdit={() => onEdit(item.id)} onDelete={() => confirmDelete(item.id)} locale={locale} />
          )}
        />
      )}
    </Screen>
  );
}

function Row({
  product,
  onEdit,
  onDelete,
  locale,
}: {
  product: Product;
  onEdit: () => void;
  onDelete: () => void;
  locale: "bn" | "en";
}) {
  const cover = product.images[0];
  const unitLbl = UNIT_LABELS[product.unit]?.[locale] ?? product.unit;
  return (
    <Card className="flex-row items-center gap-3">
      <View
        className="overflow-hidden rounded-xl"
        style={{ width: 64, height: 64, backgroundColor: "#F5EFDC" }}
      >
        {cover ? (
          <Image
            source={{ uri: cover }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        ) : null}
      </View>
      <View className="flex-1 gap-1">
        <Text weight="semibold" className="text-sm text-forest" numberOfLines={1}>
          {pickLang(product.name, locale)}
        </Text>
        <View className="flex-row items-center gap-2">
          <Badge label={categoryLabel(product.category, locale)} tone="info" />
          <Badge label={t(`seller.products.status.${product.status}`)} tone={product.status === "active" ? "success" : "neutral"} />
        </View>
        <View className="flex-row items-baseline gap-1">
          <Text weight="bold" forceLatin className="text-base text-harvest">
            {formatPrice(product.pricePerUnit, locale)}
          </Text>
          <Text className="text-xs text-forest-70">/ {unitLbl}</Text>
          <Text className="text-xs text-forest-40">
            · {formatNumber(product.quantityAvailable, locale)} {unitLbl}
          </Text>
        </View>
      </View>
      <View className="gap-1">
        <Pressable
          onPress={onEdit}
          accessibilityLabel={t("seller.products.edit")}
          className="h-9 w-9 items-center justify-center rounded-full bg-paper-shade"
        >
          <Pencil size={16} color={colors.harvest} />
        </Pressable>
        <Pressable
          onPress={onDelete}
          accessibilityLabel={t("seller.products.delete")}
          className="h-9 w-9 items-center justify-center rounded-full bg-destructive/15"
        >
          <Trash2 size={16} color={colors.destructive} />
        </Pressable>
      </View>
    </Card>
  );
}
