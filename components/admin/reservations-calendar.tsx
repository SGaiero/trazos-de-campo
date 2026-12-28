"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import {
  businessDateKey,
  formatCents,
  formatDate,
  formatMonthLabel,
  formatWeekdayDayKey,
  pluralize,
} from "@/lib/utils/format";
import type { Reservation } from "@/lib/types/domain";

function dayKey(date: Date) {
  return businessDateKey(date);
}

export function ReservationsCalendar({
  reservations,
}: {
  reservations: Reservation[];
}) {
  const initialKey = reservations[0]
    ? businessDateKey(reservations[0].pickupAt)
    : businessDateKey(new Date());

  const [month, setMonth] = useState(() => new Date(`${initialKey}T12:00:00`));
  const [selectedKey, setSelectedKey] = useState(initialKey);

  const byDay = useMemo(() => {
    const map = new Map<string, Reservation[]>();
    for (const reservation of reservations) {
      const key = businessDateKey(reservation.pickupAt);
      const list = map.get(key) ?? [];
      list.push(reservation);
      map.set(key, list);
    }

    for (const list of map.values()) {
      list.sort((a, b) => a.pickupAt.localeCompare(b.pickupAt));
    }

    return map;
  }, [reservations]);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const monthReservations = useMemo(
    () =>
      reservations.filter((reservation) =>
        isSameMonth(new Date(`${businessDateKey(reservation.pickupAt)}T12:00:00`), month),
      ),
    [reservations, month],
  );

  const monthRevenue = monthReservations.reduce(
    (sum, reservation) => sum + reservation.totalCents,
    0,
  );

  const selectedReservations = byDay.get(selectedKey) ?? [];

  return (
    <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
      <section className="card overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMonth(subMonths(month, 1))}
              aria-label="Mes anterior"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <h2 className="min-w-0 flex-1 text-center font-display text-lg capitalize text-primary-900 sm:min-w-40 sm:text-xl">
              {formatMonthLabel(month)}
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMonth(addMonths(month, 1))}
              aria-label="Mes siguiente"
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="accent">
              {monthReservations.length}{" "}
              {pluralize(monthReservations.length, "reserva", "reservas")}
            </Badge>
            <Badge tone="success">{formatCents(monthRevenue)}</Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const today = new Date();
                setMonth(today);
                setSelectedKey(businessDateKey(today));
              }}
            >
              Hoy
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-7 border-b border-border bg-secondary-50 text-center">
          {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((label) => (
            <div
              key={label}
              className="px-1 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-tertiary-500"
            >
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const key = dayKey(day);
            const dayReservations = byDay.get(key) ?? [];
            const inMonth = isSameMonth(day, month);
            const selected = key === selectedKey;
            const today = isToday(day);
            const count = dayReservations.length;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className={cn(
                  "relative min-h-20 border-b border-r border-border/60 p-1.5 text-left transition-colors last:border-r-0 sm:min-h-24 sm:p-2",
                  !inMonth && "bg-secondary-50/50 text-tertiary-300",
                  inMonth && "hover:bg-secondary-50",
                  selected && "bg-accent-50 ring-2 ring-inset ring-accent-400",
                  index >= days.length - 7 && "border-b-0",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium",
                    today && "bg-primary-900 text-secondary-50",
                    !today && inMonth && "text-primary-800",
                    !inMonth && "text-tertiary-300",
                  )}
                >
                  {day.getDate()}
                </span>

                {count > 0 ? (
                  <div className="mt-1 space-y-0.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:px-2",
                        inMonth
                          ? "bg-accent-500 text-white"
                          : "bg-tertiary-200 text-tertiary-600",
                      )}
                    >
                      {count}
                      <span className="hidden sm:inline">
                        {count === 1 ? "pedido" : "pedidos"}
                      </span>
                    </span>
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <aside className="card h-fit p-5">
        <div className="flex items-start gap-2">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary-200 text-primary-800">
            <CalendarDays className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-xl capitalize text-primary-900">
              {formatWeekdayDayKey(selectedKey)}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {selectedReservations.length}{" "}
              {pluralize(selectedReservations.length, "retiro agendado", "retiros agendados")}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {selectedReservations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-secondary-50 px-4 py-10 text-center text-sm text-muted">
              No hay reservas confirmadas para este día.
            </div>
          ) : (
            selectedReservations.map((reservation) => (
              <article
                key={reservation.id}
                className="rounded-2xl border border-border/80 bg-surface p-3.5 shadow-soft"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-primary-900">
                      {reservation.customerName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                      <CalendarDays className="size-3.5" aria-hidden />
                      {formatDate(reservation.pickupAt)}
                    </p>
                  </div>
                  <OrderStatusBadge status={reservation.status} />
                </div>

                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-tertiary-500">
                  <MapPin className="size-3" aria-hidden />
                  {reservation.code} · {reservation.itemCount}{" "}
                  {pluralize(reservation.itemCount, "unidad", "unidades")}
                </p>

                {reservation.notes ? (
                  <p className="mt-2 rounded-lg bg-secondary-100 px-2 py-1.5 text-[11px] text-primary-800">
                    {reservation.notes}
                  </p>
                ) : null}

                <p className="mt-2 text-right text-sm font-semibold text-primary-900">
                  {formatCents(reservation.totalCents)}
                </p>
              </article>
            ))
          )}
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-tertiary-500">
          El calendario incluye pedidos entregados para que el total de cada día
          siga mostrando lo ganado. Los cancelados se ocultan porque liberan el
          día automáticamente.
        </p>
      </aside>
    </div>
  );
}
