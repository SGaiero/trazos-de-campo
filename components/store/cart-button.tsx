"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/store/cart-provider";
import { cn } from "@/lib/utils/cn";

export function CartButton({ className }: { className?: string }) {
  const { count, openCart } = useCart();

  return (
    <button
      type="button"
      onClick={openCart}
      className={cn(
        "relative inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium text-primary-900 shadow-soft transition-colors hover:border-primary-300",
        className,
      )}
      aria-label={`Abrir carrito (${count} ${count === 1 ? "producto" : "productos"})`}
    >
      <ShoppingBag className="size-4" aria-hidden />
      <span className="hidden sm:inline">Carrito</span>
      {count > 0 ? (
        <span className="flex size-5 items-center justify-center rounded-full bg-accent-500 text-[11px] font-semibold text-white">
          {count}
        </span>
      ) : null}
    </button>
  );
}
