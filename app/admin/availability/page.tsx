import type { Metadata } from "next";
import { connection } from "next/server";
import { CalendarClock } from "lucide-react";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/admin/admin-skeletons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DeleteSlotButton } from "@/components/admin/delete-slot-button";
import { SlotGenerator } from "@/components/admin/slot-generator";
import { EmptyState } from "@/components/ui/empty-state";
import { toggleSlotAction } from "@/lib/actions/slots";
import { siteConfig } from "@/lib/config";
import { getManagedSlots } from "@/lib/data/slots";
import type { PickupSlot } from "@/lib/types/domain";
import {
  businessDateKey,
  formatWeekdayDayKey,
  pluralize,
} from "@/lib/utils/format";

export const metadata: Metadata = { title: "Disponibilidad" };

function addDays(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function AdminAvailabilityPage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Agenda"
        title="Disponibilidad"
        description="Definí qué fines de semana se puede retirar. El checkout muestra los sábados y domingos activos; el límite de pedidos lo marca el stock de cookies."
      />

      <Suspense fallback={<AvailabilitySkeleton />}>
        <AvailabilityContent />
      </Suspense>
    </div>
  );
}

function AvailabilitySkeleton() {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.25fr]">
      <PanelSkeleton className="h-96" />
      <PanelSkeleton className="h-[42rem]" />
    </div>
  );
}

async function AvailabilityContent() {
  await connection();
  const slots = await getManagedSlots(siteConfig.slots.bookingWindowDays);
  const today = businessDateKey(new Date());

  const grouped = new Map<string, PickupSlot[]>();
  for (const slot of slots) {
    const key = businessDateKey(slot.startsAt);
    const list = grouped.get(key) ?? [];
    list.push(slot);
    grouped.set(key, list);
  }

  const days = [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.25fr]">
      <SlotGenerator
        defaultFrom={today}
        defaultTo={addDays(today, siteConfig.slots.generatorDays)}
      />

      <section className="card overflow-hidden">
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-xl text-primary-900">
              Próximos días de retiro
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {slots.length} {pluralize(slots.length, "día", "días")} ·
              tocá uno para activarlo o desactivarlo, o usá la papelera para
              borrarlo si no tiene pedidos.
            </p>
          </div>
          <span className="flex size-9 items-center justify-center rounded-full bg-secondary-100 text-primary-700">
            <CalendarClock className="size-4" aria-hidden />
          </span>
        </header>

        {days.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="Sin días de retiro configurados"
              description="Generá tus primeros fines de semana con el formulario de la izquierda."
            />
          </div>
        ) : (
          <div className="max-h-[42rem] space-y-4 overflow-y-auto p-4">
            {days.map(([day, daySlots]) => {
              const active = daySlots.filter((slot) => slot.isActive).length;

              return (
                <div
                  key={day}
                  className="rounded-2xl border border-border/70 p-3.5"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold capitalize text-primary-900">
                      {formatWeekdayDayKey(day)}
                    </p>
                    <span className="text-[11px] text-tertiary-500">
                      {active} activos · {daySlots.length} totales
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {daySlots.map((slot) => {
                      return (
                        <div key={slot.id} className="inline-flex items-center gap-1">
                          <form action={toggleSlotAction}>
                            <input type="hidden" name="id" value={slot.id} />
                            <input
                              type="hidden"
                              name="active"
                              value={String(!slot.isActive)}
                            />
                            <button
                              type="submit"
                              title={
                                slot.isActive
                                  ? "Desactivar día de retiro"
                                  : "Activar día de retiro"
                              }
                              className={[
                                "rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors",
                                slot.isActive
                                  ? "border-success-100 bg-success-50 text-success-700 hover:border-success-500"
                                  : "border-border bg-secondary-50 text-tertiary-500 line-through hover:border-tertiary-400",
                              ].join(" ")}
                            >
                              {slot.booked} {pluralize(slot.booked, "reserva", "reservas")}
                            </button>
                          </form>
                          <DeleteSlotButton
                            slotId={slot.id}
                            dayLabel={formatWeekdayDayKey(day)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
