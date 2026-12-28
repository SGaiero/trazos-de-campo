import type { Metadata } from "next";
import { connection } from "next/server";
import {
  Palette,
  Scale,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Suspense } from "react";
import {
  PanelSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/admin/admin-skeletons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DailyFinancialsTable } from "@/components/admin/daily-financials";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatCard } from "@/components/ui/stat-card";
import { siteConfig } from "@/lib/config";
import {
  getDailyFinancials,
  getFinancialSummary,
} from "@/lib/data/finance";
import { formatCents, pluralize } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Economía" };

export default function AdminFinancePage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Resultados"
        title="Economía"
        description="Ingresos cobrados, costo de mercadería y ganancia bruta. Solo los pedidos entregados impactan en el resultado; el pipeline se muestra aparte."
      />

      <Suspense fallback={<FinanceSkeleton />}>
        <FinanceContent />
      </Suspense>
    </div>
  );
}

function FinanceSkeleton() {
  return (
    <>
      <StatsGridSkeleton />
      <StatsGridSkeleton className="mt-4" />
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <PanelSkeleton className="h-80" />
        <PanelSkeleton className="h-80" />
      </div>
      <TableSkeleton className="mt-6" rows={6} />
      <PanelSkeleton className="mt-8 h-96" />
    </>
  );
}

async function FinanceContent() {
  await connection();
  const [summary, daily] = await Promise.all([
    getFinancialSummary(),
    getDailyFinancials(),
  ]);

  const netPositive = summary.netBalanceCents >= 0;
  const recentDays = daily
    .slice(-siteConfig.admin.financeTableDays)
    .filter((day) => day.revenueCents > 0 || day.cogsCents > 0)
    .reverse();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Balance neto"
          value={formatCents(summary.netBalanceCents)}
          hint="Ingresos − costo de mercadería"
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
          hint={`${summary.deliveredOrders} ${pluralize(summary.deliveredOrders, "pedido", "pedidos")} entregados`}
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
          label="Margen bruto"
          value={
            summary.revenueCents > 0
              ? `${Math.round((summary.grossProfitCents / summary.revenueCents) * 100)}%`
              : "—"
          }
          hint="Ganancia bruta sobre ingresos"
          tone="accent"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Por entregar"
          value={formatCents(summary.pipelineRevenueCents)}
          hint={`${summary.pipelineOrders} reservas sin entregar`}
        />
        <StatCard
          label="Ticket promedio"
          value={formatCents(summary.averageTicketCents)}
          hint="Sobre pedidos entregados"
        />
        <StatCard
          label="Pedidos entregados"
          value={String(summary.deliveredOrders)}
          hint="Base de los ingresos reconocidos"
        />
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.55fr_1fr]">
        <RevenueChart data={daily} days={siteConfig.admin.financeChartDays} />

        <section className="card p-5 sm:p-6">
          <div className="flex items-start gap-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
              <Scale className="size-4" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-xl text-primary-900">
                Cómo se calcula
              </h2>
              <p className="text-xs text-muted">
                Reglas contables simples y consistentes.
              </p>
            </div>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-start justify-between gap-3 border-b border-border/70 pb-3">
              <dt className="text-muted">Ingresos</dt>
              <dd className="text-right font-medium text-primary-900">
                Total de pedidos entregados
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-border/70 pb-3">
              <dt className="text-muted">Costo de mercadería</dt>
              <dd className="text-right font-medium text-primary-900">
                Costo congelado al momento del pedido
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-muted">Por entregar</dt>
              <dd className="text-right font-medium text-primary-900">
                Reservas pendientes, no reconocidas
              </dd>
            </div>
          </dl>

          <p className="mt-4 rounded-xl bg-secondary-100 px-3 py-2.5 text-[11px] leading-relaxed text-primary-800">
            Cambiar el precio o el costo de un producto no reescribe pedidos
            anteriores: cada línea guarda una copia histórica.
          </p>
        </section>
      </div>

      <DailyFinancialsTable
        days={recentDays}
        windowDays={siteConfig.admin.financeTableDays}
      />
    </>
  );
}
