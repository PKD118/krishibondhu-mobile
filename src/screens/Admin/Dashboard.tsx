/**
 * Admin Dashboard — 4 KPI cards computed on read.
 *
 * Aggregates come from `useAdminKpis` (getCountFromServer for users/products/
 * orders + a client-side delivered-revenue sum). Spark plan blocks Cloud
 * Functions, so we cannot keep a precomputed admin_meta doc fresh — accept the
 * extra read cost in exchange for keeping the project on the free tier.
 */
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { Coins, Package, ShoppingBag, Users } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { KpiCard } from "@/components/features/KpiCard";
import { useAdminKpis } from "@/lib/queries/adminMeta";
import { useLocaleStore, t } from "@/lib/i18n";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { colors } from "@/design/tokens";

export function AdminDashboardScreen() {
  const { data, isLoading, refetch, isRefetching } = useAdminKpis();
  const locale = useLocaleStore((s) => s.locale);

  return (
    <Screen>
      <View className="px-5 pb-3 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
        <Display className="mt-3 text-harvest" style={{ fontSize: 26 }}>
          {t("admin.dashboard.title")}
        </Display>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 16 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.harvest}
            />
          }
        >
          <Card className="gap-2 bg-harvest">
            <Text weight="medium" className="text-xs uppercase tracking-widest text-paper/70">
              {t("admin.dashboard.kpiRevenue")}
            </Text>
            <Text weight="bold" forceLatin className="text-3xl text-paper">
              {formatPrice(data?.totalRevenue ?? 0, locale)}
            </Text>
            <Text className="text-xs text-paper/70">
              {t("seller.dashboard.earningsCaption")}
            </Text>
          </Card>

          <View className="flex-row gap-3">
            <KpiCard
              label={t("admin.dashboard.kpiUsers")}
              value={formatNumber(data?.totalUsers ?? 0, locale)}
              tone="harvest"
              icon={<Users size={16} color={colors.harvest} />}
            />
            <KpiCard
              label={t("admin.dashboard.kpiProducts")}
              value={formatNumber(data?.totalProducts ?? 0, locale)}
              tone="amber"
              icon={<Package size={16} color={colors.amber} />}
            />
          </View>
          <View className="flex-row gap-3">
            <KpiCard
              label={t("admin.dashboard.kpiOrders")}
              value={formatNumber(data?.totalOrders ?? 0, locale)}
              tone="clay"
              icon={<ShoppingBag size={16} color={colors.clay} />}
            />
            <KpiCard
              label={t("admin.dashboard.kpiRevenue")}
              value={formatPrice(data?.totalRevenue ?? 0, locale)}
              tone="harvest"
              icon={<Coins size={16} color={colors.harvest} />}
            />
          </View>
        </ScrollView>
      )}
    </Screen>
  );
}
