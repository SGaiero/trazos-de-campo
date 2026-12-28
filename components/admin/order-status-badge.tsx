import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_META } from "@/lib/utils/format";
import type { OrderStatus } from "@/lib/types/domain";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
