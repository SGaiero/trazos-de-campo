import { connection } from "next/server";
import { siteConfig } from "@/lib/config";
import { getDailyFinancials, getFinancialSummary } from "@/lib/data/finance";
import {
  getOrders,
  getOrderStatusCounts,
  getReservations,
  pickupWindow,
} from "@/lib/data/orders";
import { getAdminProducts } from "@/lib/data/products";
import type {
  AdminProduct,
  DailyFinancial,
  FinancialSummary,
  Order,
  OrderStatus,
  Reservation,
} from "@/lib/types/domain";

export type DashboardData = {
  summary: FinancialSummary;
  daily: DailyFinancial[];
  statusCounts: Record<OrderStatus, number>;
  upcomingReservations: Reservation[];
  recentOrders: Order[];
  lowStock: AdminProduct[];
  activeOrders: number;
};

export async function getDashboardData(): Promise<DashboardData> {
  await connection();
  const window = pickupWindow(siteConfig.admin.upcomingPickupDays);

  const [
    summary,
    daily,
    statusCounts,
    upcomingReservations,
    recentOrders,
    products,
  ] = await Promise.all([
    getFinancialSummary(),
    getDailyFinancials(),
    getOrderStatusCounts(),
    getReservations(window.from, window.to),
    getOrders(siteConfig.admin.recentOrdersLimit),
    getAdminProducts(),
  ]);

  const lowStock = products
    .filter(
      (product) =>
        product.kind === "cookie" &&
        product.isActive &&
        product.stock !== null &&
        product.stock <= siteConfig.admin.lowStockThreshold,
    )
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
    .slice(0, siteConfig.admin.lowStockLimit);

  return {
    summary,
    daily,
    statusCounts,
    upcomingReservations,
    recentOrders,
    lowStock,
    activeOrders:
      statusCounts.pending + statusCounts.preparing + statusCounts.ready,
  };
}
