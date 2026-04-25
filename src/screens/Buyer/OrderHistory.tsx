import { ActivityIndicator, FlatList, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { EmptyState } from "@/components/ui/EmptyState";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { OrderRow } from "@/components/features/OrderRow";
import { useBuyerOrders } from "@/lib/queries/orders";
import { useAuth } from "@/lib/auth/hooks";
import { t } from "@/lib/i18n";
import { colors } from "@/design/tokens";

export interface BuyerOrderHistoryProps {
  onOrderPress: (orderId: string) => void;
}

export function BuyerOrderHistoryScreen({ onOrderPress }: BuyerOrderHistoryProps) {
  const { appUser } = useAuth();
  const { data, isLoading, refetch, isRefetching } = useBuyerOrders(appUser?.uid);

  return (
    <Screen>
      <View className="px-5 pb-2 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
        <Display className="mt-3 text-harvest" style={{ fontSize: 26 }}>
          {t("buyer.history.title")}
        </Display>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      ) : !data || data.length === 0 ? (
        <View className="flex-1">
          <EmptyState title={t("buyer.history.empty")} />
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
