import { ArrowUpRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import type { Reservation } from "@/lib/types/domain";
import { formatPickupDay, pluralize } from "@/lib/utils/format";

export function UpcomingPickups({
  reservations,
  limit,
  days,
}: {
  reservations: Reservation[];
  limit: number;
  days: number;
}) {
  const visible = reservations.slice(0, limit);

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-primary-900">
            Próximos retiros
          </h2>
          <p className="mt-1 text-xs text-muted">Pendientes, preparando o listos · {days} días</p>
        </div>
        <Link
          href="/admin/calendar"
          className="inline-flex items-center gap-1 text-xs font-medium text-accent-700 hover:text-accent-800"
        >
          Calendario
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-secondary-50 px-4 py-8 text-center text-sm text-muted">
            No hay retiros agendados esta semana.
          </div>
        ) : (
          visible.map((reservation) => (
            <div
              key={reservation.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-border/70 bg-secondary-50/60 px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-primary-900">
                  {reservation.customerName}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                  <CalendarDays className="size-3.5" aria-hidden />
                  {formatPickupDay(reservation.pickupAt)}
                </p>
                <p className="mt-1 text-[11px] text-tertiary-500">
                  {reservation.code} · {reservation.itemCount}{" "}
                  {pluralize(reservation.itemCount, "unidad", "unidades")}
                </p>
              </div>
              <OrderStatusBadge status={reservation.status} />
            </div>
          ))
        )}
      </div>
    </section>
  );
}
