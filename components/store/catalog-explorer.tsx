"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/store/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils/cn";
import type { CatalogItem, ProductKind } from "@/lib/types/domain";

type Filter = "all" | ProductKind;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Todo" },
  { value: "cookie", label: "Cookies" },
  { value: "combo", label: "Combos" },
];

export function CatalogExplorer({ items }: { items: CatalogItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.kind === filter)),
    [items, filter],
  );

  const counts = useMemo(
    () => ({
      all: items.length,
      cookie: items.filter((item) => item.kind === "cookie").length,
      combo: items.filter((item) => item.kind === "combo").length,
    }),
    [items],
  );

  if (items.length === 0) {
    return (
      <EmptyState
        title="El catálogo está tomando forma"
        description="Muy pronto vas a poder reservar nuestras cookies. Si sos la persona administradora, cargá productos desde el panel."
      />
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
              filter === option.value
                ? "border-primary-900 bg-primary-900 text-secondary-50"
                : "border-border bg-surface text-primary-800 hover:border-primary-300",
            )}
          >
            {option.label}
            <span
              className={cn(
                "text-xs",
                filter === option.value ? "text-secondary-300" : "text-tertiary-500",
              )}
            >
              {counts[option.value]}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No hay productos en esta categoría"
          description="Probá con otra pestaña del catálogo."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
