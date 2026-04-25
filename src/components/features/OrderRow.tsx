import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { OrderStatusPill } from "./OrderStatusPill";
import { colors } from "@/design/tokens";
import type { Order } from "@/types/order";
import { pickLang, useLocaleStore } from "@/lib/i18n";
import { formatDateTime, formatPrice } from "@/lib/utils/format";

export function OrderRow({
  order,
  onPress,
  showCounterparty = "seller",
}: {
  order: Order;
  onPress: () => void;
  /** Show "by seller" (buyer view) or "by buyer" (seller view). */
  showCounterparty?: "seller" | "buyer";
}) {
  const locale = useLocaleStore((s) => s.locale);
  const counterparty =
    showCounterparty === "seller" ? order.sellerName : order.buyerName;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center gap-3 rounded-card bg-paper p-3"
    >
      <View
        className="overflow-hidden rounded-xl"
        style={{ width: 56, height: 56, backgroundColor: "#F5EFDC" }}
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
        <View className="flex-row items-center justify-between">
          <Text weight="semibold" className="flex-1 text-sm text-forest" numberOfLines={1}>
            {pickLang(order.productName, locale)}
          </Text>
          <OrderStatusPill status={order.status} />
        </View>
        <Text className="text-xs text-forest-70" numberOfLines={1}>
          {counterparty} · {formatDateTime(order.createdAt, locale)}
        </Text>
        <Text weight="semibold" forceLatin className="text-sm text-harvest">
          {formatPrice(order.totalPrice, locale)}
        </Text>
      </View>
      <ChevronRight size={18} color={colors.forest40} />
    </Pressable>
  );
}
