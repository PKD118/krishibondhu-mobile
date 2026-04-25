/**
 * Admin UserDetail — read-only profile snapshot.
 * Shows contact info + an activity summary (products listed for sellers,
 * orders placed for buyers, etc). Activity counts come from existing
 * seller/buyer order queries; both are scoped server-side.
 */
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import {
  Calendar,
  ChevronLeft,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBag,
  ShoppingBasket,
  Tractor,
  User as UserIcon,
} from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useUserDoc } from "@/lib/queries/users";
import { useSellerProducts } from "@/lib/queries/products";
import { useBuyerOrders, useSellerOrders } from "@/lib/queries/orders";
import { useLocaleStore, t } from "@/lib/i18n";
import { districtLabel } from "@/lib/data/districts";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { colors } from "@/design/tokens";
import type { AppUser } from "@/types/user";

export interface AdminUserDetailProps {
  uid: string;
  onBack: () => void;
}

const ROLE_ICON = {
  buyer: ShoppingBasket,
  seller: Tractor,
  admin: ShieldCheck,
} as const;

const ROLE_TONE: Record<AppUser["role"], "info" | "success" | "warning"> = {
  buyer: "info",
  seller: "success",
  admin: "warning",
};

export function AdminUserDetailScreen({ uid, onBack }: AdminUserDetailProps) {
  const { data: user, isLoading } = useUserDoc(uid);
  const locale = useLocaleStore((s) => s.locale);

  // Conditionally fetch activity by role. The hooks gate on `enabled` internally
  // when the id is undefined, so passing undefined for non-applicable roles is a
  // cheap no-op.
  const sellerProducts = useSellerProducts(user?.role === "seller" ? uid : undefined);
  const sellerOrders = useSellerOrders(user?.role === "seller" ? uid : undefined);
  const buyerOrders = useBuyerOrders(user?.role === "buyer" ? uid : undefined);

  if (isLoading || !user) {
    return (
      <Screen edges={["top"]}>
        <View className="flex-row items-center gap-3 px-5 pb-2 pt-2">
          <Pressable onPress={onBack} accessibilityRole="button" className="-ml-2 p-2">
            <ChevronLeft size={22} color={colors.forest} />
          </Pressable>
          <Display className="flex-1 text-harvest" style={{ fontSize: 22 }}>
            {t("admin.userDetail.title")}
          </Display>
        </View>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      </Screen>
    );
  }

  const RoleIcon = ROLE_ICON[user.role] ?? UserIcon;
  const roleLabel =
    user.role === "buyer"
      ? t("admin.users.roleBuyer")
      : user.role === "seller"
      ? t("admin.users.roleSeller")
      : t("admin.users.roleAdmin");

  const initial = user.displayName?.charAt(0)?.toUpperCase() || "?";

  return (
    <Screen edges={["top"]}>
      <View className="flex-row items-center gap-3 px-5 pb-2 pt-2">
        <Pressable onPress={onBack} accessibilityRole="button" className="-ml-2 p-2">
          <ChevronLeft size={22} color={colors.forest} />
        </Pressable>
        <Display className="flex-1 text-harvest" style={{ fontSize: 22 }}>
          {t("admin.userDetail.title")}
        </Display>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16 }}
      >
        <View className="items-center gap-2 pt-2">
          <View
            className="h-20 w-20 items-center justify-center rounded-full bg-harvest/10"
            style={{ overflow: "hidden" }}
          >
            <Text weight="bold" forceLatin className="text-2xl text-harvest">
              {initial}
            </Text>
          </View>
          <Display className="text-forest" style={{ fontSize: 22 }}>
            {user.displayName || (locale === "bn" ? "নাম নেই" : "No name")}
          </Display>
          <View className="flex-row items-center gap-1.5">
            <RoleIcon size={14} color={colors.forest} />
            <Badge label={roleLabel} tone={ROLE_TONE[user.role]} />
          </View>
        </View>

        <Card className="gap-3">
          <Text weight="semibold" className="text-sm text-forest-70 uppercase tracking-wide">
            {t("admin.userDetail.contact")}
          </Text>
          {user.phone ? (
            <Row icon={<Phone size={16} color={colors.harvest} />} value={user.phone} forceLatin />
          ) : null}
          {user.email ? (
            <Row icon={<Mail size={16} color={colors.harvest} />} value={user.email} forceLatin />
          ) : null}
          {user.district ? (
            <Row icon={<MapPin size={16} color={colors.harvest} />} value={districtLabel(user.district, locale)} />
          ) : null}
          <Row
            icon={<Calendar size={16} color={colors.harvest} />}
            value={user.createdAt ? formatDate(user.createdAt, locale) : "—"}
            forceLatin
          />
        </Card>

        {user.role !== "admin" ? (
          <Card className="gap-3">
            <Text weight="semibold" className="text-sm text-forest-70 uppercase tracking-wide">
              {t("admin.userDetail.activity")}
            </Text>
            {user.role === "seller" ? (
              <>
                <Stat
                  icon={<Package size={16} color={colors.harvest} />}
                  label={t("admin.userDetail.productsListed")}
                  value={formatNumber(sellerProducts.data?.length ?? 0, locale)}
                  loading={sellerProducts.isLoading}
                />
                <Stat
                  icon={<ShoppingBag size={16} color={colors.harvest} />}
                  label={t("admin.userDetail.ordersFulfilled")}
                  value={formatNumber(
                    sellerOrders.data?.filter((o) => o.status === "delivered").length ?? 0,
                    locale
                  )}
                  loading={sellerOrders.isLoading}
                />
              </>
            ) : (
              <Stat
                icon={<ShoppingBag size={16} color={colors.harvest} />}
                label={t("admin.userDetail.ordersPlaced")}
                value={formatNumber(buyerOrders.data?.length ?? 0, locale)}
                loading={buyerOrders.isLoading}
              />
            )}
          </Card>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Row({
  icon,
  value,
  forceLatin = false,
}: {
  icon: React.ReactNode;
  value: string;
  forceLatin?: boolean;
}) {
  return (
    <View className="flex-row items-center gap-2">
      {icon}
      <Text forceLatin={forceLatin} className="flex-1 text-sm text-forest">
        {value}
      </Text>
    </View>
  );
}

function Stat({
  icon,
  label,
  value,
  loading,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  loading?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-2">
        {icon}
        <Text className="text-sm text-forest-70">{label}</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={colors.harvest} size="small" />
      ) : (
        <Text weight="bold" forceLatin className="text-base text-harvest">
          {value}
        </Text>
      )}
    </View>
  );
}
