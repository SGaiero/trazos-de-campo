import type { Metadata } from "next";
import { connection } from "next/server";
import {
  ClipboardList,
  Palette,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DashboardSkeleton } from "@/components/admin/dashboard/dashboard-skeleton";
import { LowStock } from "@/components/admin/dashboard/low-stock";
import { RecentOrders } from "@/components/admin/dashboard/recent-orders";
import { UpcomingPickups } from "@/components/admin/dashboard/upcoming-pickups";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { buttonStyles } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { siteConfig } from "@/lib/config";
import { getDashboardData } from "@/lib/data/dashboard";
import { formatCents, ORDER_STATUS_META, pluralize } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Panel" };

export default function AdminDashboardPage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Resumen"
        title={`Buen día, ${siteConfig.name}`}
        description="Una mirada rápida a la economía, la producción y los retiros de los próximos días."
        actions={
          <>
            <Link href="/admin/orders" className={buttonStyles("outline", "md")}>
              <ClipboardList className="size-4" aria-hidden />
              Ver pedidos
            </Link>
            <Link href="/admin/products/new" className={buttonStyles("primary", "md")}>
              <Plus className="size-4" aria-hidden />
              Nuevo producto
            </Link>
          </>
        }
      />

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

async function DashboardContent() {
  await connection();
  const data = await getDashboardData();
  const { summary, statusCounts } = data;
  const netPositive = summary.netBalanceCents >= 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Balance neto"
          value={formatCents(summary.netBalanceCents)}
          hint="Ingresos entregados − costo de mercadería"
          tone={netPositive ? "positive" : "negative"}
          icon={
            netPositive ? (
              <TrendingUp className="size-4" aria-hidden />
            ) : (
              <TrendingDown className="size-4" aria-hidden />
            )
          }
        />
        <StatCard
          label="Ingresos entregados"
          value={formatCents(summary.revenueCents)}
          hint={`${summary.deliveredOrders} ${pluralize(summary.deliveredOrders, "pedido", "pedidos")} cobrados`}
          icon={<Wallet className="size-4" aria-hidden />}
        />
        <StatCard
          label="Ganancia bruta"
          value={formatCents(summary.grossProfitCents)}
          hint={`Costo de mercadería ${formatCents(summary.cogsCents)}`}
          tone="accent"
          icon={<Palette className="size-4" aria-hidden />}
        />
        <StatCard
          label="Pedidos activos"
          value={String(data.activeOrders)}
          hint={`${statusCounts.pending} pendientes · ${statusCounts.ready} listos`}
          icon={<ClipboardList className="size-4" aria-hidden />}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Por entregar"
          value={formatCents(summary.pipelineRevenueCents)}
          hint={`${summary.pipelineOrders} reservas por entregar`}
        />
        <StatCard
          label="Ticket promedio"
          value={formatCents(summary.averageTicketCents)}
          hint="Sobre pedidos entregados"
        />
        <StatCard
          label="Pedidos entregados"
          value={String(summary.deliveredOrders)}
          hint="Histórico del emprendimiento"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <RevenueChart data={data.daily} days={siteConfig.admin.dashboardRevenueDays} />
        <UpcomingPickups
          reservations={data.upcomingReservations}
          limit={siteConfig.admin.upcomingReservationsLimit}
          days={siteConfig.admin.upcomingPickupDays}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <RecentOrders orders={data.recentOrders} />
        <LowStock
          products={data.lowStock}
          threshold={siteConfig.admin.lowStockThreshold}
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["pending", "preparing", "ready", "delivered", "cancelled"] as const).map(
          (status) => (
            <span
              key={status}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted"
            >
              {ORDER_STATUS_META[status].label}
              <strong className="font-semibold text-primary-900">
                {statusCounts[status]}
              </strong>
            </span>
          ),
        )}
      </div>
    </>
  );
}
