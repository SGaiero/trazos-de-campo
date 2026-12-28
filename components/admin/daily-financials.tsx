import { Badge } from "@/components/ui/badge";
import type { DailyFinancial } from "@/lib/types/domain";
import { formatCents, formatDayKey } from "@/lib/utils/format";

function netTone(netCents: number) {
  return netCents >= 0 ? "text-success-700" : "text-danger-600";
}

export function DailyFinancialsTable({
  days,
  windowDays,
}: {
  days: DailyFinancial[];
  windowDays: number;
}) {
  return (
    <section className="card mt-6 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="font-display text-xl text-primary-900">Detalle diario</h2>
          <p className="mt-0.5 text-xs text-muted">
            Días con movimiento en los últimos {windowDays}
          </p>
        </div>
        <Badge tone="neutral">Caja por fecha de retiro</Badge>
      </header>

      {days.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-primary-900">
            Sin movimientos todavía
          </p>
          <p className="mt-1 text-xs text-muted">
            Cuando entregues pedidos, el detalle aparece acá.
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border/60 md:hidden">
            {days.map((day) => (
              <li key={day.day} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-primary-900">
                    {formatDayKey(day.day)}
                  </p>
                  <p className={`text-sm font-semibold ${netTone(day.netCents)}`}>
                    {formatCents(day.netCents)}
                  </p>
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <dt className="text-tertiary-500">Ingresos</dt>
                    <dd className="mt-0.5 text-primary-800">
                      {formatCents(day.revenueCents)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-tertiary-500">Costo</dt>
                    <dd className="mt-0.5 text-muted">
                      {formatCents(day.cogsCents)}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[40rem] text-sm">
              <thead>
                <tr className="border-b border-border/70 bg-secondary-50 text-left">
                  <th className="table-head px-5 py-3">Fecha</th>
                  <th className="table-head px-4 py-3 text-right">Ingresos</th>
                  <th className="table-head px-4 py-3 text-right">Costo</th>
                  <th className="table-head px-5 py-3 text-right">Neto</th>
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr
                    key={day.day}
                    className="border-b border-border/60 last:border-0"
                  >
                    <td className="px-5 py-3 text-primary-900">
                      {formatDayKey(day.day)}
                    </td>
                    <td className="px-4 py-3 text-right text-primary-800">
                      {formatCents(day.revenueCents)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted">
                      {formatCents(day.cogsCents)}
                    </td>
                    <td
                      className={`px-5 py-3 text-right font-semibold ${netTone(day.netCents)}`}
                    >
                      {formatCents(day.netCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
