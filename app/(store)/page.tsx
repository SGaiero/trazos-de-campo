import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import { CommissionForm } from "@/components/store/commission-form";
import { siteConfig } from "@/lib/config";
import { getCatalog } from "@/lib/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Trazos de campo — Martina Haneck",
  description:
    "Láminas, calendario 2027 y dibujos por encargo hechos a mano en Junín de los Andes.",
};

export default function HomePage() {
  const calendarWhatsapp = `https://wa.me/${siteConfig.contact.phone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
    "Hola Martina! Quiero reservar el Calendario 2027 — Especies de la Patagonia.",
  )}`;

  return (
    <>
      {/* Hero centrado con banda de color de ancho completo */}
      <section className="border-b border-secondary-300/70 bg-secondary-200/75">
        <div className="container-page py-20 text-center sm:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-300 bg-surface/80 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-700">
            <span className="size-1.5 rounded-full bg-accent-500" aria-hidden />
            Catálogo disponible · 2027
          </span>

          <h1 className="mx-auto mt-6 max-w-2xl font-display text-5xl font-normal tracking-tight text-primary-900 sm:text-6xl lg:text-7xl">
            {siteConfig.name}
          </h1>

          <p className="mt-3 font-display text-xl italic text-accent-600 sm:text-2xl">
            Martina Haneck
          </p>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-primary-800/80 sm:text-base">
            Láminas, calendario 2027 y dibujos por encargo hechos a mano.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="#calendario"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary-900 px-6 text-sm font-medium text-secondary-50 transition-colors hover:bg-primary-700"
            >
              Ver Calendario 2027
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="#catalogo"
              className="inline-flex h-11 items-center justify-center rounded-full border border-tertiary-400 bg-tertiary-100/90 px-6 text-sm font-medium text-tertiary-800 transition-colors hover:bg-tertiary-200"
            >
              Explorar láminas
            </Link>
          </div>
        </div>
      </section>

      {/* Destacado de temporada · Calendario 2027 */}
      <section
        id="calendario"
        className="container-page scroll-mt-24 py-16 sm:py-20"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tertiary-600">
          Destacado de temporada
        </p>
        <h2 className="mt-2 font-display text-4xl font-normal text-primary-900 sm:text-5xl">
          Calendario 2027
        </h2>

        <div className="mt-8 grid items-center gap-8 rounded-[2rem] border border-tertiary-300/80 bg-tertiary-200/70 p-5 sm:gap-10 sm:p-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:p-12">
          <div className="relative flex flex-col items-center justify-center rounded-2xl bg-secondary-300/60 px-5 pb-6 pt-12 sm:px-8 sm:pb-8 sm:pt-14">
            <span className="absolute left-4 top-4 rounded-full bg-accent-500 px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
              Edición 2027
            </span>

            <div className="w-full max-w-[270px] rounded-2xl border border-secondary-400/60 bg-surface p-4 text-center shadow-soft sm:p-5">
              <p className="text-[11px] font-medium tracking-[0.2em] text-accent-600">
                • 2027 •
              </p>

              <div className="relative mt-3 aspect-[4/5] w-full overflow-hidden rounded-xl bg-secondary-50">
                <Image
                  src={siteConfig.heroImageUrl}
                  alt="Dibujo a lápiz de un martín pescador sobre una rama"
                  fill
                  priority
                  sizes="(max-width: 640px) 75vw, 270px"
                  className="object-cover object-center"
                />
              </div>

              <div className="mt-4">
                <p className="font-display text-base leading-snug text-primary-900">
                  Especies de la Patagonia
                </p>
                <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.16em] text-tertiary-600">
                  Flora · Fauna · Hongos
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-700">
              Único modelo · 12 meses ilustrados
            </p>
            <h3 className="mt-2 text-pretty font-display text-2xl font-normal leading-tight text-primary-900 sm:text-3xl lg:text-4xl">
              Calendario 2027 — Especies de la Patagonia
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-900/80">
              Un único calendario ilustrado con temáticas de la naturaleza,
              orientado a las especies de la Patagonia. Cada mes acompaña tus
              días con una ilustración original hecha a mano con lápices de
              colores.
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-primary-900 sm:text-sm">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden />
                <span>12 meses ilustrados con especies de flora, fauna y hongos patagónicos.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden />
                <span>Impreso en papel ilustración mate de excelente calidad y gramaje.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden />
                <span>Entregas y envíos a coordinar por WhatsApp o Instagram.</span>
              </li>
            </ul>

            <div className="mt-8 flex flex-col gap-4 border-t border-tertiary-400/50 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tertiary-700">
                  Precio
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-display text-3xl text-primary-900">
                    $30.000
                  </span>
                  <span className="text-xs font-medium uppercase tracking-wider text-tertiary-700">
                    ARS
                  </span>
                </div>
              </div>

              <a
                href={calendarWhatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-tertiary-700 px-6 text-sm font-medium text-white transition-colors hover:bg-tertiary-800 sm:w-auto"
              >
                Agregar al carrito
              </a>
            </div>
          </div>
        </div>
      </section>

      {!isSupabaseConfigured() ? (
        <div className="container-page pb-6">
          <div className="rounded-2xl border border-warning-100 bg-warning-50 px-5 py-4 text-sm text-warning-700">
            <strong className="font-semibold">Modo sin configurar:</strong> agregá
            tus credenciales de Supabase en <code>.env.local</code> y corré las
            migraciones de <code>supabase/migrations</code> para ver el catálogo.
          </div>
        </div>
      ) : null}

      {/* Disponibles ahora · Láminas */}
      <section
        id="catalogo"
        className="container-page scroll-mt-24 border-t border-border/70 py-16 sm:py-20"
      >
        <div className="mb-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-600">
            Disponibles ahora
          </p>
          <h2 className="mt-2 font-display text-4xl font-normal text-primary-900 sm:text-5xl">
            Láminas
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Reproducciones de mis ilustraciones listas para enmarcar.
          </p>
        </div>

        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogSection />
        </Suspense>
      </section>

      {/* A pedido · Dibujos por encargo con banda de color acento */}
      <section
        id="encargos"
        className="scroll-mt-24 border-t border-accent-300/70 bg-accent-200/55 py-16 sm:py-20"
      >
        <div className="container-page grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-700">
              A pedido
            </p>
            <h2 className="mt-2 font-display text-4xl font-normal text-primary-900 sm:text-5xl">
              Dibujos por encargo
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-900/80">
              Realizo ilustraciones originales hechas a mano en lápices de
              colores sobre papel de calidad. Puede ser flora, fauna, tu
              mascota, un paisaje o una idea especial para regalar.
            </p>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-accent-800/80">
              Completá el formulario para armar tu consulta y enviámela directo
              por WhatsApp sin compromiso.
            </p>
          </div>

          <CommissionForm />
        </div>
      </section>
    </>
  );
}

async function CatalogSection() {
  const items = await getCatalog();
  return <CatalogExplorer items={items} />;
}

function CatalogSkeleton() {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border/80 bg-surface"
        >
          <div className="aspect-[4/3] animate-pulse bg-secondary-100" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-16 animate-pulse rounded bg-secondary-200" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-secondary-200" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-secondary-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
