import { useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { Search } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { CategoryChips } from "@/components/features/CategoryChips";
import { ProductCard } from "@/components/features/ProductCard";
import { WeatherWidget } from "@/components/features/WeatherWidget";
import { useProductList, type ProductSort } from "@/lib/queries/products";
import { useAuth } from "@/lib/auth/hooks";
import { t } from "@/lib/i18n";
import { colors } from "@/design/tokens";
import type { Product, ProductCategory } from "@/types/product";

export interface BuyerHomeProps {
  onProductPress: (productId: string) => void;
}

const SORTS: ProductSort[] = ["newest", "priceAsc", "priceDesc"];

export function BuyerHomeScreen({ onProductPress }: BuyerHomeProps) {
  const { appUser } = useAuth();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [sort, setSort] = useState<ProductSort>("newest");

  const { data, isLoading, refetch, isRefetching } = useProductList({
    category,
    search,
    sort,
  });

  return (
    <Screen>
      <View className="px-5 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
        <View className="mt-4 flex-row items-end justify-between gap-3">
          <View className="flex-1">
            <Display className="text-harvest" style={{ fontSize: 26 }}>
              {t("buyer.homeTitle")}
            </Display>
            <Text className="mt-1 text-sm text-forest-70">
              {t("app.tagline")}
            </Text>
          </View>
        </View>
        {appUser?.district ? (
          <View className="mt-4">
            <WeatherWidget districtCode={appUser.district} />
          </View>
        ) : null}

        <View className="mt-3">
          <Input
            value={search}
            onChangeText={setSearch}
            placeholder={t("buyer.searchPlaceholder")}
            leadingIcon={<Search size={18} color={colors.forest70} />}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      <View className="mt-3">
        <CategoryChips value={category} onChange={setCategory} />
      </View>

      <View className="flex-row items-center gap-2 px-5 py-2">
        {SORTS.map((s) => (
          <Pill
            key={s}
            label={t(`buyer.sort.${s}`)}
            active={sort === s}
            size="sm"
            onPress={() => setSort(s)}
          />
        ))}
      </View>

      <ProductGrid
        products={data ?? []}
        loading={isLoading}
        onProductPress={onProductPress}
        onRefresh={refetch}
        refreshing={isRefetching}
        emptyKey={search ? "buyer.empty.search" : "buyer.empty.category"}
      />
    </Screen>
  );
}

function ProductGrid({
  products,
  loading,
  onProductPress,
  onRefresh,
  refreshing,
  emptyKey,
}: {
  products: Product[];
  loading: boolean;
  onProductPress: (id: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
  emptyKey: string;
}) {
  if (loading && products.length === 0) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.harvest} />
      </View>
    );
  }
  if (products.length === 0) {
    return (
      <View className="flex-1">
        <EmptyState title={t(emptyKey)} />
      </View>
    );
  }
  return (
    <FlatList
      data={products}
      keyExtractor={(p) => p.id}
      numColumns={2}
      columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
      contentContainerStyle={{ paddingTop: 4, paddingBottom: 24, gap: 12 }}
      onRefresh={onRefresh}
      refreshing={refreshing}
      renderItem={({ item }) => (
        <View className="flex-1">
          <ProductCard product={item} onPress={() => onProductPress(item.id)} />
        </View>
      )}
    />
  );
}
