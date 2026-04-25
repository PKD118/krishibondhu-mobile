import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { OrderStatus } from "@/types/order";
import { t } from "@/lib/i18n";

const TONE_MAP: Record<OrderStatus, BadgeTone> = {
  pending: "warning",
  confirmed: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "destructive",
};

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  return <Badge label={t(`order.status.${status}`)} tone={TONE_MAP[status]} />;
}
