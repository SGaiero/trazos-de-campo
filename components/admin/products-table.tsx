import { Archive, Palette, Layers, Pencil, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { setProductActiveAction } from "@/lib/actions/products";
import type { AdminProduct } from "@/lib/types/domain";
import {
  formatCents,
  formatDayKey,
  pluralize,
  PRODUCT_KIND_LABELS,
} from "@/lib/utils/format";

function marginPercent(priceCents: number, costCents: number) {
  if (priceCents <= 0) return null;
  return Math.round(((priceCents - costCents) / priceCents) * 100);
}

function ProductThumb({
  product,
  size,
}: {
  product: AdminProduct;
  size: "sm" | "md";
}) {
  const image = product.images[0];
  const box = size === "sm" ? "size-12" : "size-11";

  return (
    <div
      className={`relative ${box} shrink-0 overflow-hidden rounded-xl bg-secondary-200`}
    >
      {image ? (
        <Image
          src={image.url}
          alt={image.alt || product.name}
          fill
          sizes={size === "sm" ? "48px" : "44px"}
          className="object-cover"
        />
      ) : (
        <span className="flex h-full items-center justify-center text-primary-600">
          {product.kind === "combo" ? (
            <Layers className="size-5" aria-hidden />
          ) : (
            <Palette className="size-5" aria-hidden />
          )}
        </span>
      )}
    </div>
  );
}

function ActiveToggle({ product }: { product: AdminProduct }) {
  return (
    <form action={setProductActiveAction}>
      <input type="hidden" name="id" value={product.id} />
      <input
        type="hidden"
        name="active"
        value={String(!product.isActive)}
      />
      <button
        type="submit"
        className={buttonStyles(product.isActive ? "ghost" : "secondary", "sm")}
      >
        {product.isActive ? (
          <>
            <Archive className="size-3.5" aria-hidden />
            Archivar
          </>
        ) : (
          <>
            <RotateCcw className="size-3.5" aria-hidden />
            Activar
          </>
        )}
      </button>
    </form>
  );
}

function EditLink({ product }: { product: AdminProduct }) {
  return (
    <Link
      href={`/admin/products/${product.id}/edit`}
      className={buttonStyles("outline", "sm")}
    >
      <Pencil className="size-3.5" aria-hidden />
      Editar
    </Link>
  );
}

export function ProductsTable({
  products,
  today,
}: {
  products: AdminProduct[];
  today: string;
}) {
  return (
    <section className="card mt-6 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="font-display text-xl text-primary-900">Catálogo</h2>
          <p className="mt-0.5 text-xs text-muted">
            {products.length}{" "}
            {pluralize(products.length, "producto", "productos")} · ordenados por
            creación
          </p>
        </div>
        <Badge tone="neutral">El stock de combos es calculado</Badge>
      </header>

      <ul className="divide-y divide-border/70 xl:hidden">
        {products.map((product) => {
          const margin = marginPercent(product.priceCents, product.costCents);
          const upcoming = product.availableFrom > today;
          const soldOut = product.availableStock <= 0;

          return (
            <li key={product.id} className="p-4">
              <div className="flex items-start gap-3">
                <ProductThumb product={product} size="sm" />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="min-w-0 truncate font-medium text-primary-900 hover:text-accent-700"
                    >
                      {product.name}
                    </Link>
                    <Badge tone={product.isActive ? "success" : "neutral"}>
                      {product.isActive ? "Activo" : "Archivado"}
                    </Badge>
                  </div>

                  <p className="mt-0.5 truncate text-[11px] text-tertiary-500">
                    {PRODUCT_KIND_LABELS[product.kind]} · /{product.slug}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-semibold text-primary-900">
                      {formatCents(product.priceCents)}
                    </span>
                    <span className="text-muted">
                      Costo {formatCents(product.costCents)}
                    </span>
                    {margin === null ? null : (
                      <Badge tone={margin >= 0 ? "success" : "danger"}>
                        {margin}%
                      </Badge>
                    )}
                  </div>

                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-tertiary-500">
                    <span>
                      Stock {product.availableStock}
                      {product.kind === "combo"
                        ? " · derivado"
                        : soldOut
                          ? " · agotado"
                          : ""}
                    </span>
                    <span aria-hidden>·</span>
                    <span>Desde {formatDayKey(product.availableFrom)}</span>
                    {upcoming ? <Badge tone="warning">Próximamente</Badge> : null}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <EditLink product={product} />
                    <ActiveToggle product={product} />
                    <DeleteProductButton
                      id={product.id}
                      name={product.name}
                      blockers={product.deleteBlockers}
                    />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden overflow-x-auto xl:block">
        <table className="w-full min-w-[56rem] text-sm">
          <thead>
            <tr className="border-b border-border/70 bg-secondary-50 text-left">
              <th className="table-head px-5 py-3">Producto</th>
              <th className="table-head px-4 py-3">Precio</th>
              <th className="table-head px-4 py-3">Costo</th>
              <th className="table-head px-4 py-3">Margen</th>
              <th className="table-head px-4 py-3">Stock</th>
              <th className="table-head px-4 py-3">Disponible</th>
              <th className="table-head px-4 py-3">Estado</th>
              <th className="table-head px-5 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const margin = marginPercent(product.priceCents, product.costCents);
              const upcoming = product.availableFrom > today;
              const soldOut = product.availableStock <= 0;

              return (
                <tr
                  key={product.id}
                  className="border-b border-border/60 last:border-0 hover:bg-secondary-50/60"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <ProductThumb product={product} size="md" />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="block truncate font-medium text-primary-900 hover:text-accent-700"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-tertiary-500">
                          <span>{PRODUCT_KIND_LABELS[product.kind]}</span>
                          <span aria-hidden>·</span>
                          <span className="truncate">/{product.slug}</span>
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-primary-900">
                    {formatCents(product.priceCents)}
                  </td>
                  <td className="px-4 py-3.5 text-muted">
                    {formatCents(product.costCents)}
                  </td>
                  <td className="px-4 py-3.5">
                    {margin === null ? (
                      <span className="text-muted">—</span>
                    ) : (
                      <Badge tone={margin >= 0 ? "success" : "danger"}>
                        {margin}%
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-primary-900">
                        {product.availableStock}
                      </span>
                      {product.kind === "combo" ? (
                        <span className="text-[11px] text-tertiary-500">
                          derivado
                        </span>
                      ) : soldOut ? (
                        <span className="text-[11px] text-danger-600">
                          agotado
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-1">
                      <span className="text-primary-800">
                        {formatDayKey(product.availableFrom)}
                      </span>
                      {upcoming ? (
                        <Badge tone="warning">Próximamente</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={product.isActive ? "success" : "neutral"}>
                      {product.isActive ? "Activo" : "Archivado"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <EditLink product={product} />
                      <ActiveToggle product={product} />
                      <DeleteProductButton
                        id={product.id}
                        name={product.name}
                        blockers={product.deleteBlockers}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
