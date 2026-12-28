"use client";

import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/store/cart-provider";
import { Button, buttonStyles } from "@/components/ui/button";
import { formatCents } from "@/lib/utils/format";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    subtotalCents,
    setQuantity,
    removeItem,
    count,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Carrito">
      <button
        type="button"
        aria-label="Cerrar carrito"
        onClick={closeCart}
        className="absolute inset-0 bg-primary-950/40 backdrop-blur-[2px]"
      />

      <div className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in flex-col bg-background shadow-2xl">
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="size-5 text-primary-700" aria-hidden />
            <h2 className="font-display text-xl text-primary-900">Tu carrito</h2>
            <span className="text-sm text-muted">({count})</span>
          </div>
          <Button variant="ghost" size="sm" onClick={closeCart} aria-label="Cerrar">
            <X className="size-4" aria-hidden />
          </Button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-secondary-200 text-primary-700">
              <ShoppingBag className="size-6" aria-hidden />
            </span>
            <p className="font-display text-xl text-primary-900">Todavía está vacío</p>
            <p className="mt-2 text-sm text-muted">
              Elegí tus cookies favoritas y reservá el día de retiro.
            </p>
            <Button className="mt-6" onClick={closeCart}>
              Ver el catálogo
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-secondary-200">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-primary-500">
                        <ShoppingBag className="size-5" aria-hidden />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="truncate font-medium text-primary-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted">
                          {item.kind === "combo" ? "Combo" : "Cookie"} ·{" "}
                          {formatCents(item.priceCents)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded-full p-1 text-tertiary-500 transition-colors hover:bg-danger-50 hover:text-danger-600"
                        aria-label={`Quitar ${item.name}`}
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-border bg-surface">
                        <button
                          type="button"
                          className="flex size-8 items-center justify-center text-primary-700 disabled:opacity-40"
                          onClick={() => setQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label="Restar una unidad"
                        >
                          <Minus className="size-3.5" aria-hidden />
                        </button>
                        <span className="w-7 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="flex size-8 items-center justify-center text-primary-700 disabled:opacity-40"
                          onClick={() => setQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.availableStock}
                          aria-label="Sumar una unidad"
                        >
                          <Plus className="size-3.5" aria-hidden />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-primary-900">
                        {formatCents(item.priceCents * item.quantity)}
                      </p>
                    </div>

                    {item.quantity >= item.availableStock ? (
                      <p className="mt-1 text-[11px] text-warning-700">
                        Llegaste al stock disponible
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-border bg-surface px-5 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="font-display text-2xl text-primary-900">
                  {formatCents(subtotalCents)}
                </span>
              </div>
              <p className="mt-1 text-xs text-tertiary-500">
                El stock se descuenta al confirmar la reserva.
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className={`${buttonStyles("primary", "lg")} mt-4 w-full`}
              >
                Reservar pedido
              </Link>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
