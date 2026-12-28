"use client";

import { Trash2, X } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteSlotAction } from "@/lib/actions/slots";

/**
 * Borra un día de retiro siempre que no tenga pedidos asociados.
 * La confirmación es inline para no depender de `window.confirm`.
 */
export function DeleteSlotButton({
  slotId,
  dayLabel,
}: {
  slotId: string;
  dayLabel: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteSlotAction(slotId);

      if (result.ok) {
        setConfirming(false);
        return;
      }

      setError(result.error ?? "No pudimos borrar el día.");
      setConfirming(false);
    });
  }

  return (
    <span className="inline-flex items-center gap-1">
      {confirming ? (
        <>
          <button
            type="button"
            disabled={pending}
            onClick={handleDelete}
            className="rounded-full bg-danger-500 px-2 py-1 text-[10px] font-medium text-white hover:bg-danger-600 disabled:opacity-50"
          >
            {pending ? "Borrando…" : "Confirmar"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setError(null);
              setConfirming(false);
            }}
            aria-label="No borrar"
            className="rounded-full border border-border p-1 text-tertiary-500 disabled:opacity-50"
          >
            <X className="size-3" aria-hidden />
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => {
            setError(null);
            setConfirming(true);
          }}
          title={`Borrar ${dayLabel}`}
          aria-label={`Borrar día de retiro ${dayLabel}`}
          className="rounded-full p-1 text-tertiary-400 transition-colors hover:bg-danger-50 hover:text-danger-600"
        >
          <Trash2 className="size-3" aria-hidden />
        </button>
      )}

      {error ? (
        <span role="alert" className="max-w-48 text-[10px] leading-tight text-danger-600">
          {error}
        </span>
      ) : null}
    </span>
  );
}
