import { connection } from "next/server";
import { siteConfig } from "@/lib/config";
import {
  mapOrder,
  mapPublicOrder,
  mapReservation,
  type OrderItemRow,
  type OrderRow,
} from "@/lib/data/mappers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/utils/errors";
import {
  businessDateKey,
  ORDER_STATUS_ORDER,
  zonedTimeToUtc,
} from "@/lib/utils/format";
import type {
  Order,
  OrderStatus,
  PublicOrder,
  Reservation,
} from "@/lib/types/domain";

type OrderWithItemsRow = OrderRow & { items: OrderItemRow[] | null };

type ReservationRow = Pick<
  OrderRow,
  "id" | "code" | "customer_name" | "status" | "pickup_at" | "total_cents" | "notes"
> & { order_items: { quantity: number }[] | null };

/**
 * Admin order list. Items are embedded in the same request so we never build a
 * URL with hundreds of UUIDs nor depend on a second round trip.
 */
export async function getOrders(
  limit: number = siteConfig.admin.ordersLimit,
): Promise<Order[]> {
  if (!isSupabaseConfigured()) return [];

  await connection();

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, items:order_items(*)")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      logServerError("getOrders", error);
      return [];
    }

    return ((data ?? []) as OrderWithItemsRow[]).map((row) =>
      mapOrder(row, row.items ?? []),
    );
  } catch (error) {
    logServerError("getOrders", error);
    return [];
  }
}

/**
 * Exact count per status. Uses `head` counts so the result is not truncated by
 * PostgREST's default row limit (a plain `select("status")` caps at 1000 rows).
 */
export async function getOrderStatusCounts(): Promise<Record<OrderStatus, number>> {
  const counts: Record<OrderStatus, number> = {
    pending: 0,
    preparing: 0,
    ready: 0,
    delivered: 0,
    cancelled: 0,
  };

  if (!isSupabaseConfigured()) return counts;

  await connection();

  try {
    const supabase = await createSupabaseServerClient();

    const results = await Promise.all(
      ORDER_STATUS_ORDER.map((status) =>
        supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("status", status),
      ),
    );

    ORDER_STATUS_ORDER.forEach((status, index) => {
      const { count, error } = results[index];
      if (error) {
        logServerError("getOrderStatusCounts", error);
        return;
      }
      counts[status] = count ?? 0;
    });

    return counts;
  } catch (error) {
    logServerError("getOrderStatusCounts", error);
    return counts;
  }
}

export async function getOrderByCode(code: string): Promise<PublicOrder | null> {
  if (!isSupabaseConfigured() || code.trim().length < 8) return null;

  await connection();

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("get_order_by_code", {
      p_code: code,
    });

    if (error) {
      logServerError("getOrderByCode", error);
      return null;
    }

    return mapPublicOrder(data);
  } catch (error) {
    logServerError("getOrderByCode", error);
    return null;
  }
}

/**
 * Confirmed reservations inside a pickup window, used by the calendar.
 * Cancelled orders free their stock and are excluded. Item counts are embedded
 * in the same request.
 */
export async function getReservations(
  fromArg?: Date,
  toArg?: Date,
  options: { includeDelivered?: boolean } = {},
): Promise<Reservation[]> {
  if (!isSupabaseConfigured()) return [];

  await connection();

  const from = fromArg ?? new Date();
  const to =
    toArg ??
    new Date(from.getTime() + siteConfig.admin.calendarDays * 24 * 60 * 60 * 1000);

  try {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("orders")
      .select(
        "id, code, customer_name, status, pickup_at, total_cents, notes, order_items(quantity)",
      )
      .gte("pickup_at", from.toISOString())
      .lte("pickup_at", to.toISOString())
      .neq("status", "cancelled");

    if (!options.includeDelivered) {
      query = query.neq("status", "delivered");
    }

    const { data, error } = await query.order("pickup_at", { ascending: true });

    if (error) {
      logServerError("getReservations", error);
      return [];
    }

    return ((data ?? []) as ReservationRow[]).map((row) => {
      const itemCount = (row.order_items ?? []).reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
      return mapReservation(row, itemCount);
    });
  } catch (error) {
    logServerError("getReservations", error);
    return [];
  }
}

/**
 * Pickup window shared by the dashboard and the calendar.
 *
 * The dashboard only wants future pickups, so it starts at `now`. The calendar
 * wants every reservation of the current business day, including pickups that
 * already happened, so it can start at 00:00 in the configured timezone.
 */
export function pickupWindow(
  days: number = siteConfig.admin.upcomingPickupDays,
  options: { fromStartOfDay?: boolean } = {},
) {
  const from = options.fromStartOfDay
    ? zonedTimeToUtc(businessDateKey(new Date()), "00:00")
    : new Date();
  const span = options.fromStartOfDay ? days + 1 : days;
  const to = new Date(from.getTime() + span * 24 * 60 * 60 * 1000);
  return { from, to };
}
