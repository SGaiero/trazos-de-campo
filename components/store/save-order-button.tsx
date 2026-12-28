"use client";

import { BookmarkCheck, BookmarkPlus } from "lucide-react";
import { useSyncExternalStore } from "react";
import { buttonStyles } from "@/components/ui/button";
import {
  getSavedOrders,
  getSavedOrdersServerSnapshot,
  saveOrderCode,
  subscribeSavedOrders,
} from "@/lib/storage/saved-orders";
import { cn } from "@/lib/utils/cn";

export function SaveOrderButton({
  code,
  className,
  size = "md",
}: {
  code: string;
  className?: string;
  size?: "md" | "lg";
}) {
  const orders = useSyncExternalStore(
    subscribeSavedOrders,
    getSavedOrders,
    getSavedOrdersServerSnapshot,
  );

  const saved = orders.some((order) => order.code === code.toUpperCase());

  if (saved) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium text-success-700",
          size === "lg" ? "h-13 px-6" : "h-11 px-5",
          className,
        )}
      >
        <BookmarkCheck className="size-4" aria-hidden />
        Guardado en este dispositivo
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => saveOrderCode(code)}
      className={cn(buttonStyles("outline", size), className)}
    >
      <BookmarkPlus className="size-4" aria-hidden />
      Guardar en este dispositivo
    </button>
  );
}
