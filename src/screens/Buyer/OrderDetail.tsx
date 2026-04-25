import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { ChevronLeft, MapPin, Phone, User } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { OrderStatusPill } from "@/components/features/OrderStatusPill";
import { useOrder } from "@/lib/queries/orders";
import { useLocaleStore, t, pickLang } from "@/lib/i18n";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/utils/format";
import { districtLabel } from "@/lib/data/districts";
import { UNIT_LABELS } from "@/lib/data/categories";
import { colors } from "@/design/tokens";

export interface OrderDetailProps {
  orderId: string;
  onBack: () => void;
  /** Buyer view shows seller; seller view shows buyer. */
  perspective: "buyer" | "seller";
}

export function OrderDetailScreen({ orderId, onBack, perspective }: OrderDetailProps) {
  const { data: order, isLoading } = useOrder(orderId);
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

  const counterpartyLabel =
    perspective === "buyer" ? t("buyer.product.by") : (locale === "bn" ? "ক্রেতা" : "Buyer");
  const counterparty =
    perspective === "buyer" ? order.sellerName : order.buyerName;
  const unitLbl = UNIT_LABELS[order.unit]?.[locale] ?? order.unit;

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

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16 }}>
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
            {counterpartyLabel}
          </Text>
          <View className="flex-row items-center gap-2">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-harvest/10">
              <User size={16} color={colors.harvest} />
            </View>
            <Text weight="semibold" className="text-base text-forest">
              {counterparty}
            </Text>
          </View>
        </Card>

        <Card className="gap-2">
          <Text weight="semibold" className="text-sm text-forest-70 uppercase tracking-wide">
            {t("buyer.order.address")}
          </Text>
          <View className="flex-row items-start gap-2">
            <MapPin size={16} color={colors.harvest} />
            <Text className="flex-1 text-sm text-forest" style={{ lineHeight: 22 }}>
              {order.deliveryAddress.line1},{" "}
              {districtLabel(order.deliveryAddress.district, locale)}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Phone size={16} color={colors.harvest} />
            <Text forceLatin className="text-sm text-forest">
              {order.deliveryAddress.phone}
            </Text>
          </View>
        </Card>

        <Card className="gap-2">
          <Text weight="semibold" className="text-sm text-forest-70 uppercase tracking-wide">
            {t("buyer.order.summary")}
          </Text>
          <Row label={t("buyer.order.subtotal")} value={formatPrice(order.totalPrice, locale)} />
          <Row label={t("buyer.order.delivery")} value={t("common.free")} />
          <View className="border-t border-hairline pt-2">
            <Row label={t("buyer.order.total")} value={formatPrice(order.totalPrice, locale)} bold />
          </View>
          <Text className="text-xs text-forest-70">
            {t("buyer.order.payment")} · {formatDateTime(order.createdAt, locale)}
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text weight={bold ? "semibold" : "regular"} className={`text-sm ${bold ? "text-forest" : "text-forest-70"}`}>
        {label}
      </Text>
      <Text
        weight={bold ? "bold" : "medium"}
        forceLatin
        className={`text-sm ${bold ? "text-harvest" : "text-forest"}`}
      >
        {value}
      </Text>
    </View>
  );
}
