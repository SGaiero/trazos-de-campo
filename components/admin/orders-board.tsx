"use client";

import {
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  GripVertical,
  LoaderCircle,
  MessageCircle,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DeleteOrderButton } from "@/components/admin/delete-order-button";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/lib/config";
import {
  changeOrderStatusAction,
  setOrderPaidAction,
} from "@/lib/actions/orders";
import { cn } from "@/lib/utils/cn";
import { whatsappUrl } from "@/lib/utils/phone";
import {
  formatCents,
  formatPickupDay,
  nextOrderStatus,
  ORDER_STATUS_META,
  pluralize,
} from "@/lib/utils/format";
import type { Order, OrderStatus } from "@/lib/types/domain";

const COLUMNS: OrderStatus[] = ["pending", "preparing", "ready", "delivered"];

export function OrdersBoard({ orders }: { orders: Order[] }) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOldDelivered, setShowOldDelivered] = useState(false);

  const deliveredCutoff = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - siteConfig.admin.deliveredVisibleDays);
    return cutoff.toISOString();
  }, []);

  const activeOrders = orders.filter((order) => order.status !== "cancelled");
  const cancelledOrders = orders.filter((order) => order.status === "cancelled");
  const oldDeliveredCount = activeOrders.filter(
    (order) => order.status === "delivered" && order.pickupAt < deliveredCutoff,
  ).length;

  async function moveOrder(order: Order, status: OrderStatus) {
    if (order.status === status) return;
    setError(null);
    setPendingId(order.id);
    const result = await changeOrderStatusAction(order.id, status);
    setPendingId(null);
    if (!result.ok) setError(result.error ?? "No pudimos mover el pedido.");
  }

  async function togglePaid(order: Order) {
    setError(null);
    setPendingId(order.id);
    const result = await setOrderPaidAction(order.id, !order.isPaid);
    setPendingId(null);
    if (!result.ok) setError(result.error ?? "No pudimos actualizar el pago.");
  }

  return (
    <div>
      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-2xl border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[60rem] lg:grid-cols-4">
          {COLUMNS.map((status) => {
            const columnOrders = activeOrders
              .filter((order) => {
                if (order.status !== status) return false;
                if (status === "delivered" && !showOldDelivered) {
                  return order.pickupAt >= deliveredCutoff;
                }
                return true;
              })
              .sort((a, b) => {
                if (status === "delivered") {
                  const paidDiff = Number(a.isPaid) - Number(b.isPaid);
                  if (paidDiff !== 0) return paidDiff;
                }
                return a.pickupAt.localeCompare(b.pickupAt);
              });
            const unpaidDeliveredCount =
              status === "delivered"
                ? columnOrders.filter((order) => !order.isPaid).length
                : 0;

            return (
              <section
                key={status}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const id = event.dataTransfer.getData("text/plain");
                  const order = orders.find((entry) => entry.id === id);
                  setDraggingId(null);
                  if (order) void moveOrder(order, status);
                }}
                className={cn(
                  "flex flex-col rounded-3xl border bg-secondary-50/50 p-2.5 lg:min-h-[70vh]",
                  draggingId ? "border-dashed border-accent-300" : "border-border",
                )}
              >
                <header className="px-2 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-primary-900">
                      {ORDER_STATUS_META[status].label}
                    </h2>
                    <Badge tone={ORDER_STATUS_META[status].tone}>
                      {columnOrders.length}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-tertiary-500">
                    {ORDER_STATUS_META[status].description}
                  </p>
                  {status === "delivered" && unpaidDeliveredCount > 0 ? (
                    <p className="mt-1.5 text-[11px] font-medium text-warning-700">
                      {unpaidDeliveredCount}{" "}
                      {unpaidDeliveredCount === 1 ? "sin cobrar" : "sin cobrar"}
                    </p>
                  ) : null}
                  {status === "delivered" && oldDeliveredCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => setShowOldDelivered((current) => !current)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-accent-700 hover:text-accent-800"
                    >
                      {showOldDelivered ? (
                        <ChevronUp className="size-3.5" aria-hidden />
                      ) : (
                        <ChevronDown className="size-3.5" aria-hidden />
                      )}
                      {showOldDelivered
                        ? "Ocultar antiguos"
                        : `Ver ${oldDeliveredCount} antiguo${oldDeliveredCount === 1 ? "" : "s"}`}
                    </button>
                  ) : null}
                </header>

                <div className="flex flex-1 flex-col gap-2">
                  {columnOrders.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-border/80 px-3 py-8 text-center text-xs text-tertiary-400">
                      {status === "delivered" && oldDeliveredCount > 0 && !showOldDelivered
                        ? `Sin entregados en los últimos ${siteConfig.admin.deliveredVisibleDays} días`
                        : "Arrastrá pedidos acá"}
                    </div>
                  ) : (
                    columnOrders.map((order) => {
                      const next = nextOrderStatus(order.status);
                      const isPending = pendingId === order.id;
                      const isDragging = draggingId === order.id;
                      const whatsappHref = whatsappUrl(
                        order.customerPhone,
                        `Hola ${order.customerName.split(" ")[0]}, te escribo sobre tu pedido ${order.code}.`,
                      );

                      return (
                        <article
                          key={order.id}
                          draggable={order.status !== "delivered"}
                          onDragStart={(event) => {
                            event.dataTransfer.setData("text/plain", order.id);
                            event.dataTransfer.effectAllowed = "move";
                            setDraggingId(order.id);
                          }}
                          onDragEnd={() => setDraggingId(null)}
                          className={cn(
                            "rounded-2xl border border-border bg-surface p-3 shadow-soft transition-all",
                            isDragging && "opacity-40",
                            isPending && "pointer-events-none opacity-60",
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {order.status !== "delivered" ? (
                                <GripVertical
                                  className="size-3.5 shrink-0 cursor-grab text-tertiary-400"
                                  aria-hidden
                                />
                              ) : null}
                              <p className="font-mono text-[11px] text-tertiary-500">
                                {order.code}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void togglePaid(order)}
                              title={order.isPaid ? "Marcar como impago" : "Marcar como cobrado"}
                              className="shrink-0 rounded-full"
                            >
                              {!order.isPaid ? (
                                <Badge tone="warning">Sin cobrar</Badge>
                              ) : (
                                <Badge tone="success">
                                  <Check className="size-3" aria-hidden />
                                  Cobrado
                                </Badge>
                              )}
                            </button>
                          </div>

                          <div className="mt-1.5 flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-primary-900">
                              {order.customerName}
                            </h3>
                            {whatsappHref ? (
                              <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noreferrer"
                                title="Escribir por WhatsApp"
                                aria-label={`Escribir por WhatsApp a ${order.customerName}`}
                                className="rounded-full p-1 text-accent-600 hover:bg-accent-50"
                              >
                                <MessageCircle className="size-3.5" aria-hidden />
                              </a>
                            ) : null}
                          </div>

                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                            <CalendarClock className="size-3.5" aria-hidden />
                            {formatPickupDay(order.pickupAt)}
                          </p>

                          <ul className="mt-2 space-y-0.5 border-t border-border/60 pt-2 text-[11px] text-tertiary-600">
                            {order.items.slice(0, 3).map((item) => (
                              <li key={item.id}>
                                {item.quantity}× {item.name}
                              </li>
                            ))}
                            {order.items.length > 3 ? (
                              <li className="text-tertiary-400">
                                +{order.items.length - 3} más
                              </li>
                            ) : null}
                          </ul>

                          {order.notes ? (
                            <p className="mt-2 line-clamp-2 rounded-lg bg-secondary-100 px-2 py-1.5 text-[11px] text-primary-800">
                              {order.notes}
                            </p>
                          ) : null}

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-primary-900">
                              {formatCents(order.totalCents)}
                            </span>
                            <span className="text-[10px] text-tertiary-500">
                              {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                              {pluralize(
                                order.items.reduce((sum, item) => sum + item.quantity, 0),
                                "unidad",
                                "unidades",
                              )}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            {next ? (
                              <button
                                type="button"
                                onClick={() => void moveOrder(order, next)}
                                className="inline-flex items-center gap-1 rounded-full bg-primary-900 px-2.5 py-1.5 text-[11px] font-medium text-secondary-50 hover:bg-primary-800"
                              >
                                {isPending ? (
                                  <LoaderCircle className="size-3 animate-spin" aria-hidden />
                                ) : (
                                  <ArrowRight className="size-3" aria-hidden />
                                )}
                                {ORDER_STATUS_META[next].label}
                              </button>
                            ) : null}

                            {order.status !== "delivered" ? (
                              confirmCancelId === order.id ? (
                                <span className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setConfirmCancelId(null);
                                      void moveOrder(order, "cancelled");
                                    }}
                                    className="rounded-full bg-danger-500 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-danger-600"
                                  >
                                    Confirmar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelId(null)}
                                    className="rounded-full border border-border p-1.5 text-tertiary-500"
                                    aria-label="No cancelar"
                                  >
                                    <X className="size-3" aria-hidden />
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(order.id)}
                                  className="rounded-full px-2 py-1.5 text-[11px] font-medium text-danger-600 hover:bg-danger-50"
                                >
                                  Cancelar
                                </button>
                              )
                            ) : null}

                            <DeleteOrderButton
                              orderId={order.id}
                              code={order.code}
                            />
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <section className="card mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-xl text-primary-900">
              Pedidos cancelados
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              El stock se restaura automáticamente al cancelar.
            </p>
          </div>
          <Badge tone="danger">{cancelledOrders.length}</Badge>
        </div>

        {cancelledOrders.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">
            No hay pedidos cancelados.
          </p>
        ) : (
          <ul className="divide-y divide-border/60">
            {cancelledOrders.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-tertiary-500">
                    {order.code}
                  </span>
                  <span className="text-primary-900">{order.customerName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted">
                    {formatPickupDay(order.pickupAt)}
                  </span>
                  <OrderStatusBadge status="cancelled" />
                  <span className="font-medium text-primary-900">
                    {formatCents(order.totalCents)}
                  </span>
                  <DeleteOrderButton
                    orderId={order.id}
                    code={order.code}
                    compact
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
