import { useMemo } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { Package, Clock, CheckCircle2, Coins } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { KpiCard } from "@/components/features/KpiCard";
import { OrderRow } from "@/components/features/OrderRow";
import { useSellerProducts } from "@/lib/queries/products";
import { useSellerOrders } from "@/lib/queries/orders";
import { useAuth } from "@/lib/auth/hooks";
import { useLocaleStore, t } from "@/lib/i18n";
import { formatPrice, formatNumber } from "@/lib/utils/format";
import { colors } from "@/design/tokens";

export interface SellerDashboardProps {
  onOpenOrders: () => void;
  onOpenOrderDetail: (orderId: string) => void;
}

export function SellerDashboardScreen({ onOpenOrders, onOpenOrderDetail }: SellerDashboardProps) {
  const { appUser } = useAuth();
  const locale = useLocaleStore((s) => s.locale);
  const products = useSellerProducts(appUser?.uid);
  const orders = useSellerOrders(appUser?.uid, "all");

  const kpis = useMemo(() => {
    const ps = products.data ?? [];
    const os = orders.data ?? [];
    const active = ps.filter((p) => p.status === "active").length;
    const pending = os.filter((o) => o.status === "pending").length;
    const delivered = os.filter((o) => o.status === "delivered").length;
    const revenue = os.filter((o) => o.status === "delivered").reduce((s, o) => s + o.totalPrice, 0);
    return { active, pending, delivered, revenue };
  }, [products.data, orders.data]);

  const recent = (orders.data ?? []).slice(0, 4);

  return (
    <Screen>
      <View className="px-5 pb-2 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16, paddingTop: 8 }}>
        <View className="gap-1">
          <Text className="text-sm text-forest-70">{t("seller.dashboard.title")}</Text>
          <Display className="text-harvest" style={{ fontSize: 26 }}>
            {appUser?.displayName ?? ""}
          </Display>
        </View>

        <Card className="bg-harvest" shadow={false}>
          <Text weight="medium" className="text-xs uppercase tracking-wider text-paper/80">
            {t("seller.dashboard.earnings")}
          </Text>
          <Text weight="bold" forceLatin className="mt-1 text-3xl text-paper">
            {formatPrice(kpis.revenue, locale)}
          </Text>
          <Text className="mt-1 text-xs text-paper/80">{t("seller.dashboard.earningsCaption")}</Text>
        </Card>

        {orders.isLoading || products.isLoading ? (
          <View className="items-center justify-center py-8">
            <ActivityIndicator color={colors.harvest} />
          </View>
        ) : (
          <View className="gap-3">
            <View className="flex-row gap-3">
              <KpiCard
                label={t("seller.dashboard.kpiActive")}
                value={formatNumber(kpis.active, locale)}
                icon={<Package size={16} color={colors.harvest} />}
                tone="harvest"
              />
              <KpiCard
                label={t("seller.dashboard.kpiPending")}
                value={formatNumber(kpis.pending, locale)}
                icon={<Clock size={16} color={colors.amber} />}
                tone="amber"
              />
            </View>
            <View className="flex-row gap-3">
              <KpiCard
                label={t("seller.dashboard.kpiDelivered")}
                value={formatNumber(kpis.delivered, locale)}
                icon={<CheckCircle2 size={16} color={colors.harvest} />}
                tone="harvest"
              />
              <KpiCard
                label={t("seller.dashboard.kpiRevenue")}
                value={formatPrice(kpis.revenue, locale)}
                icon={<Coins size={16} color={colors.clay} />}
                tone="clay"
              />
            </View>
          </View>
        )}

        <View className="gap-2">
          <View className="flex-row items-center justify-between">
            <Text weight="semibold" className="text-base text-forest">
              {t("seller.dashboard.recent")}
            </Text>
            <Button
              label={t("seller.dashboard.viewAll")}
              variant="ghost"
              size="md"
              fullWidth={false}
              onPress={onOpenOrders}
            />
          </View>
          {recent.length === 0 ? (
            <Card>
              <Text className="text-sm text-forest-70">{t("seller.orders.empty")}</Text>
            </Card>
          ) : (
            <View className="gap-2">
              {recent.map((o) => (
                <OrderRow
                  key={o.id}
                  order={o}
                  onPress={() => onOpenOrderDetail(o.id)}
                  showCounterparty="buyer"
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
