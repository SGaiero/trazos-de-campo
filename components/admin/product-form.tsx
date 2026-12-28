"use client";

import {
  CircleAlert,
  Layers,
  Package,
  Palette,
  Sparkles,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { ProductImageInput } from "@/components/admin/product-image-input";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  saveProductAction,
  type ProductActionState,
} from "@/lib/actions/products";
import { siteConfig } from "@/lib/config";
import type {
  AdminProduct,
  CookieOption,
  ProductKind,
} from "@/lib/types/domain";
import { centsToPesos, formatCents, pesosToCents } from "@/lib/utils/format";

const INITIAL_STATE: ProductActionState = null;

export function ProductForm({
  product,
  cookieOptions,
  defaultAvailableFrom,
}: {
  product: AdminProduct | null;
  cookieOptions: CookieOption[];
  defaultAvailableFrom: string;
}) {
  const [state, formAction] = useActionState(saveProductAction, INITIAL_STATE);
  const [kind, setKind] = useState<ProductKind>(product?.kind ?? "cookie");
  const [price, setPrice] = useState(
    product ? centsToPesos(product.priceCents) : "",
  );
  const [cost, setCost] = useState(
    product ? centsToPesos(product.costCents) : "0",
  );
  const [stock, setStock] = useState(String(product?.stock ?? 1));
  const [selected, setSelected] = useState<Record<string, number>>(() => {
    const available = new Set(cookieOptions.map((option) => option.id));
    return Object.fromEntries(
      (product?.components ?? [])
        .filter((component) => available.has(component.id))
        .map((component) => [component.id, component.quantity]),
    );
  });

  const components = useMemo(
    () =>
      Object.entries(selected)
        .filter(([, quantity]) => quantity > 0)
        .map(([productId, quantity]) => ({ productId, quantity })),
    [selected],
  );

  const priceCents = pesosToCents(price);
  const costCents = pesosToCents(cost);
  const marginCents = priceCents - costCents;
  const marginPercent =
    priceCents > 0 ? Math.round((marginCents / priceCents) * 100) : null;

  const comboCostCents = cookieOptions.reduce(
    (total, option) => total + (selected[option.id] ?? 0) * option.costCents,
    0,
  );
  const comboPriceCents = cookieOptions.reduce(
    (total, option) => total + (selected[option.id] ?? 0) * option.priceCents,
    0,
  );

  function toggleComponent(id: string) {
    setSelected((previous) => {
      if (previous[id]) {
        const next = { ...previous };
        delete next[id];
        return next;
      }
      return { ...previous, [id]: 1 };
    });
  }

  function updateQuantity(id: string, value: number) {
    const quantity = Number.isFinite(value)
      ? Math.min(20, Math.max(1, Math.trunc(value)))
      : 1;
    setSelected((previous) => ({ ...previous, [id]: quantity }));
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="allergens" value="" />
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <input
        type="hidden"
        name="components"
        value={JSON.stringify(components)}
      />

      {state?.error ? (
        <p
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-xl border border-danger-100 bg-danger-50 px-3.5 py-3 text-sm text-danger-700"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.error}
        </p>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
                <Tag className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-xl text-primary-900">
                  Identidad
                </h2>
                <p className="text-xs text-muted">
                  Nombre, tipo y descripción que ve el cliente en la tienda.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <Label>Tipo de publicación</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <KindButton
                    active={kind === "cookie"}
                    onClick={() => setKind("cookie")}
                    disabled={Boolean(product)}
                    icon={<Palette className="size-4" aria-hidden />}
                    title="Obra o lámina individual"
                    description="Stock propio y auditable."
                  />
                  <KindButton
                    active={kind === "combo"}
                    onClick={() => setKind("combo")}
                    disabled={Boolean(product)}
                    icon={<Layers className="size-4" aria-hidden />}
                    title="Set combinado"
                    description="Armado con obras del catálogo."
                  />
                </div>
                {product ? (
                  <p className="mt-2 text-xs text-tertiary-500">
                    El tipo no se puede cambiar después de crear la obra. Creá
                    una nueva si necesitás otra estructura.
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name">Título de la obra</Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={product?.name ?? ""}
                    placeholder="Ej: Martín pescador"
                    maxLength={120}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="slug" hint="opcional">
                    Identificador
                  </Label>
                  <Input
                    id="slug"
                    name="slug"
                    defaultValue={product?.slug ?? ""}
                    placeholder="martin-pescador-a4"
                    maxLength={80}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={product?.description ?? ""}
                  placeholder="Detalles de la ilustración, papel, inspiración o historia…"
                  maxLength={1200}
                />
              </div>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
                <Palette className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-xl text-primary-900">
                  Ficha técnica de la obra
                </h2>
                <p className="text-xs text-muted">
                  Estos datos aparecen en la tarjeta del catálogo público.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="artworkType">Formato</Label>
                <select
                  id="artworkType"
                  name="artworkType"
                  defaultValue={product?.artworkType ?? "print"}
                  className="field-input"
                >
                  <option value="print">Lámina (print)</option>
                  <option value="original">Original (pieza única)</option>
                </select>
              </div>

              <div>
                <Label htmlFor="dimensions">Medidas</Label>
                <Input
                  id="dimensions"
                  name="dimensions"
                  defaultValue={product?.dimensions ?? ""}
                  placeholder="Ej: 21 × 29,7 cm (A4)"
                  maxLength={120}
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="technique">Técnica y soporte</Label>
                <Input
                  id="technique"
                  name="technique"
                  defaultValue={product?.technique ?? ""}
                  placeholder="Ej: Lápices de colores sobre papel mate 250g"
                  maxLength={160}
                />
              </div>
            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-secondary-50/70 p-3.5">
              <input
                type="checkbox"
                name="framed"
                defaultChecked={Boolean(product?.framed)}
                className="mt-0.5 size-4 rounded border-border accent-accent-500"
              />
              <span>
                <span className="block text-sm font-medium text-primary-900">
                  Incluye marco
                </span>
                <span className="block text-xs text-muted">
                  Muestra la etiqueta &ldquo;Enmarcado&rdquo; en el catálogo.
                </span>
              </span>
            </label>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
                <Package className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-xl text-primary-900">
                  Precio, costo y stock
                </h2>
                <p className="text-xs text-muted">
                  Los importes se guardan en centavos para evitar redondeos.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="price">
                  Precio de venta ({siteConfig.currency})
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="0"
                  required
                />
              </div>
              <div>
                <Label htmlFor="cost">
                  Costo por unidad ({siteConfig.currency})
                </Label>
                <Input
                  id="cost"
                  name="cost"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={cost}
                  onChange={(event) => setCost(event.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              {kind === "cookie" ? (
                <div>
                  <Label htmlFor="stock">Stock actual</Label>
                  <Input
                    id="stock"
                    name="stock"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100000}
                    step={1}
                    value={stock}
                    onChange={(event) => setStock(event.target.value)}
                    required
                  />
                  <p className="mt-1.5 text-xs text-muted">
                    Usá 1 si es una obra original única.
                  </p>
                </div>
              ) : (
                <div>
                  <Label>Stock del set</Label>
                  <div className="rounded-xl border border-border bg-secondary-50 px-3.5 py-2.5 text-sm text-primary-800">
                    {product
                      ? `Derivado: ${product.availableStock} sets disponibles`
                      : "Se calcula con el stock de sus obras"}
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    No se edita a mano: depende de las obras que lo componen.
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="availableFrom">Disponible desde</Label>
                <Input
                  id="availableFrom"
                  name="availableFrom"
                  type="date"
                  defaultValue={product?.availableFrom ?? defaultAvailableFrom}
                  required
                />
              </div>
            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-secondary-50/70 p-3.5">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={product?.isActive ?? true}
                className="mt-0.5 size-4 rounded border-border accent-accent-500"
              />
              <span>
                <span className="block text-sm font-medium text-primary-900">
                  Obra activa
                </span>
                <span className="block text-xs text-muted">
                  Si la desactivás, desaparece del catálogo público pero
                  conserva su historial.
                </span>
              </span>
            </label>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary-200 text-primary-800">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-xl text-primary-900">
                  Imágenes
                </h2>
                <p className="text-xs text-muted">
                  Subí fotos claras de la obra (podés agregar varias para el carrusel).
                </p>
              </div>
            </div>

            <div className="mt-5">
              <ProductImageInput
                defaultImages={product?.images ?? []}
                defaultImageAlt={product?.images[0]?.alt ?? null}
              />
            </div>
          </section>

          {kind === "combo" ? (
            <section className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-full bg-accent-100 text-accent-700">
                    <Layers className="size-4" aria-hidden />
                  </span>
                  <div>
                    <h2 className="font-display text-xl text-primary-900">
                      Composición del set
                    </h2>
                    <p className="text-xs text-muted">
                      Cada venta descuenta el stock de estas obras.
                    </p>
                  </div>
                </div>
                <Badge tone={components.length > 0 ? "success" : "warning"}>
                  {components.length}{" "}
                  {components.length === 1 ? "obra" : "obras"}
                </Badge>
              </div>

              {cookieOptions.length === 0 ? (
                <p className="mt-5 rounded-2xl border border-dashed border-border bg-secondary-50 p-6 text-center text-sm text-muted">
                  Todavía no hay obras activas. Creá o reactivá una obra
                  individual para poder armar sets.
                </p>
              ) : (
                <div className="mt-4 space-y-2">
                  {cookieOptions.map((option) => {
                    const quantity = selected[option.id] ?? 0;
                    const checked = quantity > 0;
                    const archived = !option.isActive;

                    return (
                      <div
                        key={option.id}
                        className={[
                          "flex flex-wrap items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors",
                          checked
                            ? "border-accent-300 bg-accent-50/60"
                            : archived
                              ? "border-warning-100 bg-warning-50/40"
                              : "border-border bg-surface",
                        ].join(" ")}
                      >
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleComponent(option.id)}
                            className="size-4 shrink-0 rounded border-border accent-accent-500"
                          />
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span className="block truncate text-sm font-medium text-primary-900">
                                {option.name}
                              </span>
                              {archived ? (
                                <Badge tone="warning">Archivada</Badge>
                              ) : null}
                            </span>
                            <span className="block text-[11px] text-tertiary-500">
                              Venta {formatCents(option.priceCents)} · costo{" "}
                              {formatCents(option.costCents)}
                            </span>
                          </span>
                        </label>

                        {checked ? (
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`component-${option.id}`}
                              className="text-[11px] text-muted"
                            >
                              Cantidad
                            </label>
                            <Input
                              id={`component-${option.id}`}
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={20}
                              step={1}
                              value={quantity}
                              onChange={(event) =>
                                updateQuantity(
                                  option.id,
                                  Number(event.target.value),
                                )
                              }
                              className="w-20 py-1.5 text-center"
                            />
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="mt-4 rounded-xl bg-secondary-100 px-3 py-2.5 text-xs text-primary-800">
                Las obras archivadas no se pueden agregar a un set nuevo, pero
                se conservan si ya formaban parte de este. Mientras haya una
                archivada, el set no se puede vender.
              </p>
            </section>
          ) : null}
        </div>

        <aside className="card sticky top-6 space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">
              Resumen
            </p>
            <h2 className="mt-1 font-display text-2xl text-primary-900">
              {product ? "Editar obra" : "Nueva obra"}
            </h2>
          </div>

          <dl className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Precio</dt>
              <dd className="font-medium text-primary-900">
                {priceCents > 0 ? formatCents(priceCents) : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Costo</dt>
              <dd className="font-medium text-primary-900">
                {costCents > 0 ? formatCents(costCents) : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
              <dt className="text-muted">Margen por unidad</dt>
              <dd
                className={[
                  "font-semibold",
                  marginCents >= 0 ? "text-success-700" : "text-danger-600",
                ].join(" ")}
              >
                {priceCents > 0 ? formatCents(marginCents) : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Margen</dt>
              <dd>
                {marginPercent === null ? (
                  <span className="text-muted">—</span>
                ) : (
                  <Badge tone={marginPercent >= 0 ? "success" : "danger"}>
                    {marginPercent}%
                  </Badge>
                )}
              </dd>
            </div>
          </dl>

          {kind === "combo" ? (
            <div className="rounded-2xl border border-border bg-secondary-50 p-3.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Componentes
              </p>
              <div className="mt-2 space-y-1.5 text-xs text-primary-800">
                <p className="flex justify-between gap-2">
                  <span>Costo estimado</span>
                  <span className="font-medium">
                    {formatCents(comboCostCents)}
                  </span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Precio por separado</span>
                  <span className="font-medium">
                    {formatCents(comboPriceCents)}
                  </span>
                </p>
              </div>
              {comboCostCents > 0 ? (
                <button
                  type="button"
                  onClick={() => setCost(centsToPesos(comboCostCents))}
                  className="mt-3 w-full rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-primary-800 transition-colors hover:border-accent-400 hover:text-accent-700"
                >
                  Usar costo de componentes
                </button>
              ) : null}
            </div>
          ) : null}

          {product ? (
            <div className="rounded-2xl bg-secondary-100 px-3.5 py-3 text-xs text-primary-800">
              <p className="font-medium">Stock actual</p>
              <p className="mt-0.5 text-muted">
                {product.availableStock} unidades disponibles para vender
              </p>
            </div>
          ) : null}

          <div className="space-y-2 border-t border-border pt-4">
            <SubmitButton className="w-full">
              {product ? "Guardar cambios" : "Crear obra"}
            </SubmitButton>
            <Link
              href="/admin/products"
              className={buttonStyles("ghost", "md") + " w-full"}
            >
              Cancelar
            </Link>
          </div>

          <p className="text-[11px] leading-relaxed text-tertiary-500">
            Los precios y costos se congelan en cada pedido: cambiar el catálogo
            no altera el historial.
          </p>
        </aside>
      </div>
    </form>
  );
}

function KindButton({
  active,
  onClick,
  disabled = false,
  icon,
  title,
  description,
}: {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={[
        "flex items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors",
        active
          ? "border-accent-400 bg-accent-50 ring-1 ring-accent-400"
          : "border-border bg-surface hover:border-primary-300",
        disabled ? "cursor-not-allowed opacity-70 hover:border-border" : "",
      ].join(" ")}
    >
      <span
        className={[
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
          active
            ? "bg-accent-500 text-white"
            : "bg-secondary-200 text-primary-700",
        ].join(" ")}
      >
        {icon}
      </span>
      <span>
        <span className="block text-sm font-medium text-primary-900">
          {title}
        </span>
        <span className="block text-xs text-muted">{description}</span>
      </span>
    </button>
  );
}
