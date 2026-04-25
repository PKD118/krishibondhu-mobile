/**
 * Admin Transactions — every order across the platform with a status filter.
 * Read-only entry to the shared OrderDetail screen (admin perspective shows
 * buyer view by default).
 */
import { useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { OrderRow } from "@/components/features/OrderRow";
import { useAllOrders } from "@/lib/queries/orders";
import { t } from "@/lib/i18n";
import { colors } from "@/design/tokens";
import type { OrderStatus } from "@/types/order";

export interface AdminTransactionsProps {
  onOrderPress: (orderId: string) => void;
}

type Filter = "all" | OrderStatus;

const FILTERS: Filter[] = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export function AdminTransactionsScreen({ onOrderPress }: AdminTransactionsProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading, refetch, isRefetching } = useAllOrders(filter);

  return (
    <Screen>
      <View className="px-5 pb-3 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
        <Display className="mt-3 text-harvest" style={{ fontSize: 26 }}>
          {t("admin.transactions.title")}
        </Display>
      </View>

      <View className="pb-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {FILTERS.map((f) => (
            <Pill
              key={f}
              label={
                f === "all"
                  ? t("admin.transactions.all")
                  : t(`order.status.${f}`)
              }
              active={filter === f}
              onPress={() => setFilter(f)}
              size="sm"
            />
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      ) : !data || data.length === 0 ? (
        <View className="flex-1">
          <EmptyState title={t("admin.transactions.empty")} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24, gap: 10 }}
          onRefresh={refetch}
          refreshing={isRefetching}
          renderItem={({ item }) => (
            <OrderRow order={item} onPress={() => onOrderPress(item.id)} showCounterparty="seller" />
          )}
        />
      )}
    </Screen>
  );
}
