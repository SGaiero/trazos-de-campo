"use client";

import { CalendarPlus, CircleAlert, CircleCheckBig } from "lucide-react";
import { useActionState } from "react";
import { Input, Label } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { generateSlotsAction, type SlotActionState } from "@/lib/actions/slots";

const INITIAL_STATE: SlotActionState = null;

export function SlotGenerator({
  defaultFrom,
  defaultTo,
}: {
  defaultFrom: string;
  defaultTo: string;
}) {
  const [state, formAction] = useActionState(generateSlotsAction, INITIAL_STATE);

  return (
    <form action={formAction} className="card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
          <CalendarPlus className="size-4" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl text-primary-900">
            Generar días de retiro
          </h2>
          <p className="text-xs text-muted">
            Creá días de retiro para cualquier día de la semana; luego podés activar o desactivar cada fecha.
          </p>
        </div>
      </div>

      {state?.error ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-danger-100 bg-danger-50 px-3 py-2.5 text-sm text-danger-700"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.error}
        </p>
      ) : null}

      {state?.success ? (
        <p
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-success-100 bg-success-50 px-3 py-2.5 text-sm text-success-700"
        >
          <CircleCheckBig className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.success}
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="from">Desde</Label>
          <Input id="from" name="from" type="date" defaultValue={defaultFrom} required />
        </div>
        <div>
          <Label htmlFor="to">Hasta</Label>
          <Input id="to" name="to" type="date" defaultValue={defaultTo} required />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-tertiary-500">
          Los días existentes no se duplican ni se sobrescriben.
        </p>
        <SubmitButton className="w-full sm:w-auto" pendingLabel="Generando…">Generar días</SubmitButton>
      </div>
    </form>
  );
}
