import { siteConfig } from "@/lib/config";
import { formatCents, formatDayKey, formatShortDayKey } from "@/lib/utils/format";
import type { DailyFinancial } from "@/lib/types/domain";

export function RevenueChart({
  data,
  days = siteConfig.admin.dashboardRevenueDays,
}: {
  data: DailyFinancial[];
  days?: number;
}) {
  const visible = data.slice(-days);
  const max = Math.max(...visible.map((day) => day.revenueCents), 1);
  const total = visible.reduce((sum, day) => sum + day.revenueCents, 0);
  const hasSales = visible.some((day) => day.revenueCents > 0);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-primary-900">
            Ingresos entregados
          </h2>
          <p className="mt-1 text-xs text-muted">
            Últimos {visible.length} días · pedidos con estado Entregado
          </p>
        </div>
        <p className="font-display text-2xl text-primary-900">
          {formatCents(total)}
        </p>
      </div>

      {!hasSales ? (
        <div className="mt-6 flex h-40 items-center justify-center rounded-2xl border border-dashed border-border bg-secondary-50 text-sm text-muted">
          Todavía no hay ventas entregadas en este período.
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex h-40 items-end gap-1 sm:gap-1.5">
            {visible.map((day) => {
              const height = Math.max((day.revenueCents / max) * 100, day.revenueCents > 0 ? 4 : 1);
              return (
                <div
                  key={day.day}
                  className="group relative flex h-full flex-1 items-end"
                  title={`${formatDayKey(day.day)}: ${formatCents(day.revenueCents)}`}
                >
                  <div
                    className="w-full rounded-t-md bg-secondary-400 transition-colors group-hover:bg-accent-500"
                    style={{ height: `${height}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-tertiary-500">
            <span>{formatShortDayKey(visible[0].day)}</span>
            <span>{formatShortDayKey(visible[visible.length - 1].day)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
