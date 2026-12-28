"use client";

import { Trash2, X } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteOrderAction } from "@/lib/actions/orders";

/**
 * Borra el pedido y descuenta su importe del dashboard y de economía.
 * La confirmación es inline para no depender de `window.confirm`.
 */
export function DeleteOrderButton({
  orderId,
  code,
  compact = false,
}: {
  orderId: string;
  code: string;
  compact?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteOrderAction(orderId);

      if (result.ok) {
        setConfirming(false);
        return;
      }

      setError(result.error ?? "No pudimos borrar el pedido.");
      setConfirming(false);
    });
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      {confirming ? (
        <span className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={pending}
            onClick={handleDelete}
            className="rounded-full bg-danger-500 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-danger-600 disabled:opacity-50"
          >
            {pending ? "Borrando…" : "Confirmar"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirming(false)}
            aria-label="No borrar"
            className="rounded-full border border-border p-1.5 text-tertiary-500 disabled:opacity-50"
          >
            <X className="size-3" aria-hidden />
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => {
            setError(null);
            setConfirming(true);
          }}
          title={`Borrar ${code}: se descuenta de economía y se devuelve el stock`}
          aria-label={`Borrar pedido ${code}`}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-medium text-danger-600 hover:bg-danger-50"
        >
          <Trash2 className="size-3" aria-hidden />
          {compact ? null : "Borrar"}
        </button>
      )}

      {error ? (
        <span role="alert" className="max-w-52 text-right text-[10px] leading-tight text-danger-600">
          {error}
        </span>
      ) : null}
    </span>
  );
}
