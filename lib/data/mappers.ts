import type {
  ArtworkType,
  CatalogComponent,
  CatalogImage,
  CatalogItem,
  DailyFinancial,
  FinancialSummary,
  Order,
  OrderItem,
  OrderStatus,
  PickupSlot,
  ProductKind,
  PublicOrder,
  Reservation,
} from "@/lib/types/domain";

export type CatalogRow = {
  id: string;
  kind: ProductKind;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  available_from: string;
  allergens: string[] | null;
  artwork_type?: ArtworkType | null;
  technique?: string | null;
  dimensions?: string | null;
  framed?: boolean | null;
  available_stock: number;
  released: boolean;
  images: CatalogImage[] | null;
  components: CatalogComponent[] | null;
};

export type ProductRow = {
  id: string;
  kind: ProductKind;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  stock: number | null;
  available_from: string;
  is_active: boolean;
  allergens: string[] | null;
  artwork_type?: ArtworkType | null;
  technique?: string | null;
  dimensions?: string | null;
  framed?: boolean | null;
  created_at: string;
};

export type OrderRow = {
  id: string;
  code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  notes: string | null;
  status: OrderStatus;
  pickup_at: string;
  subtotal_cents: number;
  discount_cents: number;
  total_cents: number;
  is_paid: boolean;
  created_at: string;
};

export type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_kind: ProductKind;
  name_snapshot: string;
  quantity: number;
  unit_price_cents: number;
  unit_cost_cents: number;
  line_total_cents: number;
};

export function mapCatalogItem(row: CatalogRow): CatalogItem {
  return {
    id: row.id,
    kind: row.kind,
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    availableFrom: row.available_from,
    allergens: row.allergens ?? [],
    artworkType: row.artwork_type ?? null,
    technique: row.technique ?? "",
    dimensions: row.dimensions ?? "",
    framed: Boolean(row.framed),
    availableStock: row.available_stock ?? 0,
    released: row.released ?? true,
    images: row.images ?? [],
    components: row.components ?? [],
  };
}

export function mapOrder(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    id: row.id,
    code: row.code,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    notes: row.notes,
    status: row.status,
    pickupAt: row.pickup_at,
    subtotalCents: row.subtotal_cents,
    discountCents: row.discount_cents,
    totalCents: row.total_cents,
    isPaid: row.is_paid,
    createdAt: row.created_at,
    items: items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      kind: item.product_kind,
      name: item.name_snapshot,
      quantity: item.quantity,
      unitPriceCents: item.unit_price_cents,
      unitCostCents: item.unit_cost_cents,
      lineTotalCents: item.line_total_cents,
    })),
  };
}

export function mapOrderItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    productId: row.product_id,
    kind: row.product_kind,
    name: row.name_snapshot,
    quantity: row.quantity,
    unitPriceCents: row.unit_price_cents,
    unitCostCents: row.unit_cost_cents,
    lineTotalCents: row.line_total_cents,
  };
}

export function mapSlot(row: {
  id: string;
  starts_at: string;
  ends_at: string;
  booked: number;
  is_active: boolean;
}): PickupSlot {
  return {
    id: row.id,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    booked: row.booked ?? 0,
    isActive: row.is_active,
  };
}

export function mapReservation(
  row: Pick<OrderRow, "id" | "code" | "customer_name" | "status" | "pickup_at" | "total_cents" | "notes">,
  itemCount: number,
): Reservation {
  return {
    id: row.id,
    code: row.code,
    customerName: row.customer_name,
    status: row.status,
    pickupAt: row.pickup_at,
    totalCents: row.total_cents,
    itemCount,
    notes: row.notes,
  };
}



export type FinancialSummaryRow = {
  delivered_orders: number | null;
  revenue_cents: number | null;
  cogs_cents: number | null;
  pipeline_revenue_cents: number | null;
  pipeline_orders: number | null;
  gross_profit_cents: number | null;
  net_balance_cents: number | null;
  average_ticket_cents: number | null;
};

export function mapFinancialSummary(row: FinancialSummaryRow): FinancialSummary {
  return {
    deliveredOrders: row.delivered_orders ?? 0,
    revenueCents: Number(row.revenue_cents ?? 0),
    cogsCents: Number(row.cogs_cents ?? 0),
    pipelineRevenueCents: Number(row.pipeline_revenue_cents ?? 0),
    pipelineOrders: row.pipeline_orders ?? 0,
    grossProfitCents: Number(row.gross_profit_cents ?? 0),
    netBalanceCents: Number(row.net_balance_cents ?? 0),
    averageTicketCents: Number(row.average_ticket_cents ?? 0),
  };
}

export type DailyFinancialRow = {
  day: string;
  revenue_cents: number | null;
  cogs_cents: number | null;
  net_cents: number | null;
};

export function mapDailyFinancial(row: DailyFinancialRow): DailyFinancial {
  return {
    day: row.day,
    revenueCents: Number(row.revenue_cents ?? 0),
    cogsCents: Number(row.cogs_cents ?? 0),
    netCents: Number(row.net_cents ?? 0),
  };
}

export function mapPublicOrder(value: unknown): PublicOrder | null {
  if (!value || typeof value !== "object") return null;
  return value as PublicOrder;
}
