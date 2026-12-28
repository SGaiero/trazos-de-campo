"use client";

import { Bookmark, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  getSavedOrders,
  getSavedOrdersServerSnapshot,
  removeSavedOrder,
  subscribeSavedOrders,
} from "@/lib/storage/saved-orders";

export function SavedOrders() {
  const orders = useSyncExternalStore(
    subscribeSavedOrders,
    getSavedOrders,
    getSavedOrdersServerSnapshot,
  );

  if (orders.length === 0) return null;

  return (
    <section className="card p-6 sm:p-7">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
          <Bookmark className="size-4" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl text-primary-900">
            En este dispositivo
          </h2>
          <p className="text-xs text-muted">
            Los últimos pedidos que abriste acá.
          </p>
        </div>
      </div>

      <ul className="divide-y divide-border/70">
        {orders.map((order) => (
          <li
            key={order.code}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <Link
              href={`/pedido/${order.code}`}
              className="font-mono text-sm font-semibold tracking-wider text-primary-900 hover:text-accent-700"
            >
              {order.code}
            </Link>
            <button
              type="button"
              onClick={() => removeSavedOrder(order.code)}
              aria-label={`Quitar ${order.code} de este dispositivo`}
              className="inline-flex size-8 items-center justify-center rounded-full text-tertiary-500 transition-colors hover:bg-danger-50 hover:text-danger-600"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
