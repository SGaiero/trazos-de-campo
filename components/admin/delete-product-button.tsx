"use client";

import { Trash2 } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { deleteProductAction } from "@/lib/actions/products";
import type { DeleteBlocker } from "@/lib/types/domain";

const BLOCKER_LABELS: Record<DeleteBlocker, string> = {
  combo: "combos",
};

function DeleteSubmitButton({
  name,
  title,
}: {
  name: string;
  title: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      title={title}
      aria-label={`Borrar producto ${name}`}
      className="flex size-9 items-center justify-center rounded-full border border-border text-tertiary-500 transition-colors hover:border-danger-300 hover:bg-danger-50 hover:text-danger-600 disabled:pointer-events-none disabled:opacity-50"
    >
      <Trash2 className="size-3.5" aria-hidden />
    </button>
  );
}

export function DeleteProductButton({
  id,
  name,
  blockers,
}: {
  id: string;
  name: string;
  blockers: DeleteBlocker[];
}) {
  const [state, formAction] = useActionState(deleteProductAction, null);
  const reason = blockers.length
    ? `No se puede borrar: ${blockers.map((blocker) => BLOCKER_LABELS[blocker]).join(", ")}`
    : null;

  return (
    <div className="flex flex-col items-end gap-1">
      <form
        action={formAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              `¿Borrar el producto "${name}"? Esta acción no se puede deshacer.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={id} />
        <DeleteSubmitButton
          name={name}
          title={reason ?? "Borrar producto"}
        />
      </form>

      {reason ? (
        <p
          className="max-w-56 text-right text-[11px] leading-tight text-warning-700"
          title={reason}
        >
          {reason}
        </p>
      ) : null}

      {state?.error ? (
        <p
          role="alert"
          className="max-w-56 text-right text-[11px] leading-tight text-danger-600"
        >
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
