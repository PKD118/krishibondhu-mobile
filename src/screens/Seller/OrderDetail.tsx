/**
 * Seller order detail — buyer-perspective info + status update buttons.
 * Status transitions: pending → confirmed → shipped → delivered.
 * Cancel is allowed from pending or confirmed.
 */
import { ActivityIndicator, Alert, Pressable, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { ChevronLeft, MapPin, Phone, User } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { OrderStatusPill } from "@/components/features/OrderStatusPill";
import { useOrder, useUpdateOrderStatus } from "@/lib/queries/orders";
import { useLocaleStore, t, pickLang } from "@/lib/i18n";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/utils/format";
import { districtLabel } from "@/lib/data/districts";
import { UNIT_LABELS } from "@/lib/data/categories";
import { colors } from "@/design/tokens";
import type { OrderStatus } from "@/types/order";

export interface SellerOrderDetailProps {
  orderId: string;
  onBack: () => void;
}

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "confirmed",
  confirmed: "shipped",
  shipped: "delivered",
};

export function SellerOrderDetailScreen({ orderId, onBack }: SellerOrderDetailProps) {
  const { data: order, isLoading } = useOrder(orderId);
  const update = useUpdateOrderStatus();
  const locale = useLocaleStore((s) => s.locale);

  if (isLoading || !order) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      </Screen>
    );
  }

  const unitLbl = UNIT_LABELS[order.unit]?.[locale] ?? order.unit;
  const next = NEXT_STATUS[order.status];

  function go(toStatus: OrderStatus) {
    update
      .mutateAsync({ id: order!.id, status: toStatus })
      .catch((e) => Alert.alert(t("common.error"), String(e?.message ?? e)));
  }

  function nextLabel(s: OrderStatus): string {
    switch (s) {
      case "confirmed": return t("seller.orders.actions.confirm");
      case "shipped": return t("seller.orders.actions.ship");
      case "delivered": return t("seller.orders.actions.deliver");
      default: return t("common.confirm");
    }
  }

  return (
    <Screen edges={["top"]}>
      <View className="flex-row items-center gap-3 px-5 pb-2 pt-2">
        <Pressable onPress={onBack} accessibilityRole="button" className="-ml-2 p-2">
          <ChevronLeft size={22} color={colors.forest} />
        </Pressable>
        <Display className="flex-1 text-harvest" style={{ fontSize: 22 }}>
          #{order.id.slice(0, 6).toUpperCase()}
        </Display>
        <OrderStatusPill status={order.status} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, gap: 16 }}>
        <Card className="flex-row gap-3">
          <View
            className="overflow-hidden rounded-xl"
            style={{ width: 80, height: 80, backgroundColor: "#F5EFDC" }}
          >
            {order.productImage ? (
              <Image
                source={{ uri: order.productImage }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            ) : null}
          </View>
          <View className="flex-1 gap-1">
            <Text weight="semibold" className="text-base text-forest" numberOfLines={2}>
              {pickLang(order.productName, locale)}
            </Text>
            <Text className="text-sm text-forest-70">
              {formatNumber(order.quantity, locale)} {unitLbl} ·{" "}
              {formatPrice(order.pricePerUnit, locale)}/{unitLbl}
            </Text>
            <Text weight="bold" forceLatin className="text-base text-harvest">
              {formatPrice(order.totalPrice, locale)}
            </Text>
          </View>
        </Card>

        <Card className="gap-2">
          <Text weight="semibold" className="text-sm text-forest-70 uppercase tracking-wide">
            {locale === "bn" ? "ক্রেতা" : "Buyer"}
          </Text>
          <View className="flex-row items-center gap-2">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-harvest/10">
              <User size={16} color={colors.harvest} />
            </View>
            <Text weight="semibold" className="text-base text-forest">{order.buyerName}</Text>
          </View>
          <View className="flex-row items-start gap-2">
            <MapPin size={16} color={colors.harvest} />
            <Text className="flex-1 text-sm text-forest" style={{ lineHeight: 22 }}>
              {order.deliveryAddress.line1},{" "}
              {districtLabel(order.deliveryAddress.district, locale)}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Phone size={16} color={colors.harvest} />
            <Text forceLatin className="text-sm text-forest">{order.deliveryAddress.phone}</Text>
          </View>
        </Card>

        <Card className="gap-2">
          <Text weight="semibold" className="text-sm text-forest-70 uppercase tracking-wide">
            {t("buyer.order.summary")}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-forest-70">{t("buyer.order.subtotal")}</Text>
            <Text weight="medium" forceLatin className="text-sm text-forest">
              {formatPrice(order.totalPrice, locale)}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-forest-70">{t("buyer.order.delivery")}</Text>
            <Text weight="medium" forceLatin className="text-sm text-forest">{t("common.free")}</Text>
          </View>
          <View className="flex-row items-center justify-between border-t border-hairline pt-2">
            <Text weight="semibold" className="text-base text-forest">{t("buyer.order.total")}</Text>
            <Text weight="bold" forceLatin className="text-xl text-harvest">{formatPrice(order.totalPrice, locale)}</Text>
          </View>
          <Text className="text-xs text-forest-70">
            {t("buyer.order.payment")} · {formatDateTime(order.createdAt, locale)}
          </Text>
        </Card>
      </ScrollView>

      {next || order.status === "pending" || order.status === "confirmed" ? (
        <View className="absolute bottom-0 left-0 right-0 gap-2 border-t border-hairline bg-paper px-5 pb-6 pt-4">
          {next ? (
            <Button label={nextLabel(next)} loading={update.isPending} onPress={() => go(next)} />
          ) : null}
          {order.status === "pending" || order.status === "confirmed" ? (
            <Button
              label={t("seller.orders.actions.cancel")}
              variant="secondary"
              loading={update.isPending}
              onPress={() => go("cancelled")}
            />
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}
