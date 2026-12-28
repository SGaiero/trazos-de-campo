"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FormHint, Input, Label } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  lookupOrdersAction,
  type OrderLookupState,
} from "@/lib/actions/order-lookup";
import { formatCents, formatPickupDay, ORDER_STATUS_META } from "@/lib/utils/format";

const INITIAL_STATE: OrderLookupState = { status: "idle" };

export function OrderLookupForm() {
  const [state, formAction] = useActionState(lookupOrdersAction, INITIAL_STATE);

  return (
    <section className="card p-6 sm:p-7">
      <div className="mb-5 flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
          <Search className="size-4" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl text-primary-900">Buscar por datos</h2>
          <p className="text-xs text-muted">
            Funciona desde cualquier dispositivo.
          </p>
        </div>
      </div>

      <form action={formAction}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="lookupEmail">Email</Label>
            <Input
              id="lookupEmail"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="tu@email.com"
            />
          </div>
          <div>
            <Label htmlFor="lookupPhone">Teléfono</Label>
            <Input
              id="lookupPhone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="El que usaste al reservar"
            />
          </div>
        </div>

        <FormHint>
          Usá los mismos datos del checkout. No hace falta contraseña ni código.
        </FormHint>

        <div className="mt-5">
          <SubmitButton pendingLabel="Buscando…">
            <Search className="size-4" aria-hidden />
            Buscar mis pedidos
          </SubmitButton>
        </div>
      </form>

      {state.status === "error" ? (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700"
        >
          {state.message}
        </div>
      ) : null}

      {state.status === "success" ? (
        state.orders.length === 0 ? (
          <EmptyState
            className="mt-6"
            title="No encontramos pedidos"
            description="Revisá que el email y el teléfono sean los mismos que usaste al reservar. Si el problema sigue, escribinos y lo buscamos juntos."
          />
        ) : (
          <div className="mt-6">
            <p className="text-sm text-muted">
              {state.orders.length === 1
                ? "Encontramos 1 pedido"
                : `Encontramos ${state.orders.length} pedidos`}
            </p>

            <ul className="mt-3 space-y-3">
              {state.orders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];

                return (
                  <li
                    key={order.code}
                    className="rounded-2xl border border-border bg-surface p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-semibold tracking-wider text-primary-900">
                          {order.code}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Retiro: {formatPickupDay(order.pickupAt)}
                        </p>
                        <p className="text-xs text-muted">
                          {order.itemCount}{" "}
                          {order.itemCount === 1 ? "unidad" : "unidades"} ·{" "}
                          {formatCents(order.totalCents)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <Link
                          href={`/pedido/${order.code}`}
                          className={buttonStyles("outline", "sm")}
                        >
                          Ver
                          <ArrowRight className="size-3.5" aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )
      ) : null}
    </section>
  );
}
