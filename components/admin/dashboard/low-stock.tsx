import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { AdminProduct } from "@/lib/types/domain";
import { formatDayKey, pluralize } from "@/lib/utils/format";

export function LowStock({
  products,
  threshold,
}: {
  products: AdminProduct[];
  threshold: number;
}) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-primary-900">Stock bajo</h2>
          <p className="mt-1 text-xs text-muted">
            Obras y láminas con {threshold} unidades o menos
          </p>
        </div>
        <Badge tone={products.length > 0 ? "warning" : "success"}>
          {products.length} {pluralize(products.length, "alerta", "alertas")}
        </Badge>
      </div>

      <div className="mt-4 space-y-2.5">
        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-secondary-50 px-4 py-8 text-center text-sm text-muted">
            Todo el stock está en orden.
          </div>
        ) : (
          products.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-primary-900">
                  {product.name}
                </p>
                <p className="text-[11px] text-tertiary-500">
                  Disponible desde {formatDayKey(product.availableFrom)}
                </p>
              </div>
              <Link href={`/admin/products/${product.id}/edit`}>
                <Badge tone="warning">{product.stock} u.</Badge>
              </Link>
            </div>
          ))
        )}
      </div>

      <Link
        href="/admin/products"
        className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent-700 hover:text-accent-800"
      >
        Gestionar productos
        <ArrowUpRight className="size-3.5" aria-hidden />
      </Link>
    </section>
  );
}
