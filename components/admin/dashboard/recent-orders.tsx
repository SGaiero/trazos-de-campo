import Link from "next/link";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import type { Order } from "@/lib/types/domain";
import { formatCents, formatPickupDay } from "@/lib/utils/format";

export function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="font-display text-xl text-primary-900">
          Pedidos recientes
        </h2>
        <Link
          href="/admin/orders"
          className="text-xs font-medium text-accent-700 hover:text-accent-800"
        >
          Ver todos
        </Link>
      </div>

      <ul className="divide-y divide-border/60 sm:hidden">
        {orders.length === 0 ? (
          <li className="px-5 py-8 text-center text-sm text-muted">
            Todavía no hay pedidos.
          </li>
        ) : (
          orders.map((order) => (
            <li key={order.id} className="px-5 py-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-primary-900">
                    {order.customerName}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-tertiary-500">
                    {order.code}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
                <span>{formatPickupDay(order.pickupAt)}</span>
                <span className="font-medium text-primary-900">
                  {formatCents(order.totalCents)}
                </span>
              </div>
            </li>
          ))
        )}
      </ul>

      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[36rem] text-sm">
          <thead>
            <tr className="border-b border-border/70 bg-secondary-50 text-left">
              <th className="table-head px-5 py-3">Pedido</th>
              <th className="table-head px-5 py-3">Cliente</th>
              <th className="table-head px-5 py-3">Retiro</th>
              <th className="table-head px-5 py-3">Estado</th>
              <th className="table-head px-5 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  Todavía no hay pedidos.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="border-b border-border/60 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs text-primary-800">
                    {order.code}
                  </td>
                  <td className="px-5 py-3 text-primary-900">{order.customerName}</td>
                  <td className="px-5 py-3 text-muted">
                    {formatPickupDay(order.pickupAt)}
                  </td>
                  <td className="px-5 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-primary-900">
                    {formatCents(order.totalCents)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
