"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/store/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils/cn";
import type { CatalogItem } from "@/lib/types/domain";

type Filter = "all" | "original" | "print" | "combo";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "original", label: "Originales" },
  { value: "print", label: "Láminas" },
  { value: "combo", label: "Sets" },
];

export function CatalogExplorer({ items }: { items: CatalogItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(() => {
    if (filter === "all") return items;
    if (filter === "combo") return items.filter((item) => item.kind === "combo");
    return items.filter(
      (item) => item.kind !== "combo" && item.artworkType === filter,
    );
  }, [items, filter]);

  const counts = useMemo(
    () => ({
      all: items.length,
      original: items.filter(
        (item) => item.kind !== "combo" && item.artworkType === "original",
      ).length,
      print: items.filter(
        (item) => item.kind !== "combo" && item.artworkType === "print",
      ).length,
      combo: items.filter((item) => item.kind === "combo").length,
    }),
    [items],
  );

  if (items.length === 0) {
    return (
      <EmptyState
        title="El catálogo está tomando forma"
        description="Muy pronto vas a poder reservar láminas y obras originales. Si sos la administradora, cargá tus dibujos desde el panel."
      />
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-end gap-2">
        {FILTERS.filter((f) => f.value === "all" || counts[f.value] > 0).map(
          (option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors",
                filter === option.value
                  ? "border-accent-500 bg-accent-500 text-white"
                  : "border-transparent bg-transparent text-tertiary-600 hover:border-tertiary-200 hover:bg-tertiary-50 hover:text-tertiary-800",
              )}
            >
              {option.label}
            </button>
          ),
        )}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No hay obras en esta categoría"
          description="Probá seleccionando otra categoría del catálogo."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
