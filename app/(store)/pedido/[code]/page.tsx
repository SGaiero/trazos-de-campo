import type { Metadata } from "next";
import {
  ClipboardList,
  Palette,
  Layers,
  MapPin,
  MessageCircle,
  User,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderStatusTracker } from "@/components/store/order-status-tracker";
import { SaveOrderButton } from "@/components/store/save-order-button";
import { ShareOrderButton } from "@/components/store/share-order-button";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { getOrderByCode } from "@/lib/data/orders";
import {
  formatCents,
  formatDate,
  formatPickupDay,
  ORDER_STATUS_META,
} from "@/lib/utils/format";

type PageProps = { params: Promise<{ code: string }> };

export const metadata: Metadata = {
  title: "Tu reserva",
  robots: { index: false, follow: false },
};

export default function PublicOrderPage({ params }: PageProps) {
  return (
    <Suspense fallback={<OrderFallback />}>
      <OrderContent params={params} />
    </Suspense>
  );
}

async function OrderContent({ params }: PageProps) {
  const { code } = await params;
  const order = await getOrderByCode(code);

  if (!order) notFound();

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div className="container-page max-w-3xl py-10 lg:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 hover:text-accent-700"
      >
        <Palette className="size-3.5" aria-hidden />
        {siteConfig.name}
      </Link>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">
            Tu reserva
          </p>
          <h1 className="mt-1.5 break-words font-display text-3xl text-primary-900 sm:text-4xl">
            Pedido {order.code}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Creado el {formatDate(order.createdAt)} · guardá este código para
            retirar.
          </p>
        </div>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>

      <section className="card mt-6 overflow-hidden">
        <div className="border-b border-border bg-secondary-50 px-5 py-5 sm:px-6">
          <OrderStatusTracker status={order.status} />
          <p className="mt-3 text-center text-xs text-muted">{meta.description}</p>
        </div>

        <dl className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <dt className="text-xs uppercase tracking-wider text-tertiary-500">
              Retiro
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-primary-900">
              <MapPin className="size-4 text-accent-600" aria-hidden />
              {formatPickupDay(order.pickupAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-tertiary-500">
              A nombre de
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-primary-900">
              <User className="size-4 text-accent-600" aria-hidden />
              {order.customerName}
            </dd>
          </div>
        </dl>
      </section>

      <section className="card mt-5 overflow-hidden">
        <header className="flex items-center gap-2 border-b border-border px-5 py-4">
          <ClipboardList className="size-4 text-primary-700" aria-hidden />
          <h2 className="font-display text-xl text-primary-900">
            Detalle del pedido
          </h2>
        </header>

        <ul className="divide-y divide-border/70">
          {order.items.map((item, index) => (
            <li
              key={`${item.name}-${index}`}
              className="flex items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary-200 text-primary-700">
                  {item.kind === "combo" ? (
                    <Layers className="size-4" aria-hidden />
                  ) : (
                    <Palette className="size-4" aria-hidden />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-primary-900">
                    {item.quantity}× {item.name}
                  </p>
                  <p className="text-[11px] text-tertiary-500">
                    {item.kind === "combo" ? "Combo" : "Cookie"} ·{" "}
                    {formatCents(item.unitPriceCents)} c/u
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-sm font-semibold text-primary-900">
                {formatCents(item.lineTotalCents)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-border bg-secondary-50 px-5 py-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Subtotal</dt>
            <dd className="text-primary-900">
              {formatCents(order.subtotalCents)}
            </dd>
          </div>
          {order.discountCents > 0 ? (
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Descuento</dt>
              <dd className="text-success-700">
                −{formatCents(order.discountCents)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-2">
            <dt className="font-medium text-primary-900">Total</dt>
            <dd className="font-display text-2xl text-primary-900">
              {formatCents(order.totalCents)}
            </dd>
          </div>
        </dl>
      </section>

      {order.notes ? (
        <section className="mt-5 rounded-2xl border border-border bg-surface px-5 py-4">
          <p className="text-xs uppercase tracking-wider text-tertiary-500">
            Notas
          </p>
          <p className="mt-1.5 text-sm text-primary-800">{order.notes}</p>
        </section>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={`${buttonStyles("primary", "lg")} w-full flex-1`}>
          Volver al catálogo
        </Link>
        <a
          href={`mailto:${siteConfig.contact.email}?subject=Pedido%20${order.code}`}
          className={`${buttonStyles("outline", "lg")} w-full flex-1`}
        >
          <MessageCircle className="size-4" aria-hidden />
          Consultar por mi pedido
        </a>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <SaveOrderButton code={order.code} size="lg" className="w-full flex-1" />
        <ShareOrderButton code={order.code} size="lg" className="w-full flex-1" />
      </div>

      <p className="mt-4 text-center text-xs text-tertiary-500">
        Sin pago online: abonás al retirar. Si necesitás reprogramar, escribinos
        con tu código de pedido.{" "}
        <Link
          href="/mis-pedidos"
          className="font-medium text-accent-700 hover:text-accent-800"
        >
          Buscar otro pedido
        </Link>
      </p>
    </div>
  );
}

function OrderFallback() {
  return (
    <div className="container-page max-w-3xl py-10 lg:py-16">
      <div className="h-4 w-28 animate-pulse rounded bg-secondary-200" />
      <div className="mt-6 h-10 w-64 animate-pulse rounded bg-secondary-200" />
      <div className="mt-8 h-64 animate-pulse rounded-3xl bg-secondary-100" />
      <div className="mt-5 h-44 animate-pulse rounded-3xl bg-secondary-100" />
    </div>
  );
}
