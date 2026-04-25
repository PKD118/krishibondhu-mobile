import { useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Display } from "@/components/ui/Text";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { OrderRow } from "@/components/features/OrderRow";
import { useSellerOrders } from "@/lib/queries/orders";
import { useAuth } from "@/lib/auth/hooks";
import { t } from "@/lib/i18n";
import { colors } from "@/design/tokens";
import type { OrderStatus } from "@/types/order";

export interface SellerOrdersProps {
  onOrderPress: (orderId: string) => void;
}

type Tab = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

const TABS: Tab[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export function SellerOrdersScreen({ onOrderPress }: SellerOrdersProps) {
  const { appUser } = useAuth();
  const [tab, setTab] = useState<Tab>("pending");
  const { data, isLoading, refetch, isRefetching } = useSellerOrders(
    appUser?.uid,
    tab as OrderStatus
  );

  return (
    <Screen>
      <View className="px-5 pb-3 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
        <Display className="mt-3 text-harvest" style={{ fontSize: 26 }}>
          {t("seller.orders.title")}
        </Display>
      </View>

      <View className="pb-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {TABS.map((s) => (
            <Pill
              key={s}
              label={t(`seller.orders.tabs.${s}`)}
              active={tab === s}
              onPress={() => setTab(s)}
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
          <EmptyState title={t("seller.orders.empty")} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24, gap: 10 }}
          onRefresh={refetch}
          refreshing={isRefetching}
          renderItem={({ item }) => (
            <OrderRow order={item} onPress={() => onOrderPress(item.id)} showCounterparty="buyer" />
          )}
        />
      )}
    </Screen>
  );
}
