"use client";

import { CalendarCheck } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils/cn";
import {
  businessDateKey,
  formatShortDayKey,
  formatShortWeekdayDayKey,
} from "@/lib/utils/format";
import type { PickupSlot } from "@/lib/types/domain";

export function SlotPicker({
  slots,
  selectedSlotId,
  onChange,
}: {
  slots: PickupSlot[];
  selectedSlotId: string;
  onChange: (slotId: string) => void;
}) {
  const groups = useMemo(() => {
    const byDay = new Map<string, PickupSlot[]>();
    for (const slot of slots) {
      const key = businessDateKey(slot.startsAt);
      const list = byDay.get(key) ?? [];
      list.push(slot);
      byDay.set(key, list);
    }
    return [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  const selectedDay = useMemo(() => {
    const slot = slots.find((entry) => entry.id === selectedSlotId);
    return slot ? businessDateKey(slot.startsAt) : groups[0]?.[0] ?? null;
  }, [slots, selectedSlotId, groups]);

  if (slots.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-5 text-sm text-muted">
        <p className="flex items-center gap-2 font-medium text-primary-800">
          <CalendarCheck className="size-4" aria-hidden />
          No hay días de retiro disponibles por ahora
        </p>
        <p className="mt-1.5">
          Escribinos y coordinamos una entrega especial.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-tertiary-500">
          <CalendarCheck className="size-3.5" aria-hidden />
          Elegí el día de retiro
        </p>
        <div className="no-scrollbar flex w-full gap-2 overflow-x-auto pb-1">
          {groups.map(([day, daySlots]) => {
            const active = day === selectedDay;

            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  const firstSlot = daySlots[0];
                  if (firstSlot) onChange(firstSlot.id);
                }}
                className={cn(
                  "min-w-[8.5rem] rounded-2xl border px-3 py-2.5 text-left transition-colors",
                  active
                    ? "border-primary-900 bg-primary-900 text-secondary-50"
                    : "border-border bg-surface text-primary-800 hover:border-primary-300",
                )}
              >
                <span className="block text-xs capitalize opacity-80">
                  {formatShortWeekdayDayKey(day)}
                </span>
                <span className="mt-0.5 block text-sm font-medium">
                  {formatShortDayKey(day)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
