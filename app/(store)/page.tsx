import type { Metadata } from "next";
import { CalendarCheck, Palette, PenTool, Sparkles, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { getCatalog } from "@/lib/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Dibujos e ilustraciones",
  description:
    "Obras originales y láminas ilustradas a mano. Reservá online y coordiná el retiro en Junín de los Andes.",
};

const STEPS = [
  {
    icon: PenTool,
    title: "Elegí tu obra",
    description:
      "Dibujos originales únicos, láminas o sets combinados. El stock que ves es el real.",
  },
  {
    icon: CalendarCheck,
    title: "Elegí el día de retiro",
    description:
      "Seleccioná una fecha disponible en la agenda. La reserva aparta la obra al instante.",
  },
  {
    icon: Palette,
    title: "Retirá tu dibujo",
    description:
      "Preparamos tu obra lista para entregar. Guardá tu código o consultalo en Mis pedidos.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-secondary-300/50 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-accent-100/60 blur-3xl"
          aria-hidden
        />

        <div className="container-page relative grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="animate-fade-in">
            <Badge tone="accent">
              <Sparkles className="size-3.5" aria-hidden />
              Hecho a mano en Junín de los Andes
            </Badge>

            <h1 className="mt-5 max-w-xl text-pretty font-display text-5xl leading-[1.02] text-primary-900 sm:text-6xl">
              Dibujos que nacen{" "}
              <span className="italic text-accent-700">trazo a trazo</span> en el campo.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              {siteConfig.tagline} Elegí tu obra favorita, reservá el día de
              retiro que te quede cómodo y te la preparamos con cuidado.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="#catalogo" className={buttonStyles("primary", "lg")}>
                Ver el catálogo
              </Link>
              <Link href="#como-funciona" className={buttonStyles("outline", "lg")}>
                Cómo funciona
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-primary-800">
              <span className="flex items-center gap-2">
                <Star className="size-4 fill-accent-500 text-accent-500" aria-hidden />
                Obras de autor
              </span>
              <span className="flex items-center gap-2">
                <PenTool className="size-4 text-accent-600" aria-hidden />
                Stock en tiempo real
              </span>
              <span className="flex items-center gap-2">
                <CalendarCheck className="size-4 text-accent-600" aria-hidden />
                Retiro coordinado
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-3 rotate-2 rounded-[2.5rem] bg-secondary-300/70" aria-hidden />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-secondary-50 shadow-lift">
              <Image
                src={siteConfig.heroImageUrl}
                alt="Dibujo a lápiz de un martín pescador sobre una rama"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 rounded-2xl border border-border bg-surface px-4 py-3 shadow-lift sm:-left-8">
              <p className="font-display text-2xl text-primary-900">
                Retiro a elección
              </p>
              <p className="text-xs text-muted">en Junín de los Andes</p>
            </div>
          </div>
        </div>
      </section>

      {!isSupabaseConfigured() ? (
        <div className="container-page">
          <div className="rounded-2xl border border-warning-100 bg-warning-50 px-5 py-4 text-sm text-warning-700">
            <strong className="font-semibold">Modo sin configurar:</strong> agregá
            tus credenciales de Supabase en <code>.env.local</code> y corré las
            migraciones de <code>supabase/migrations</code> para ver el catálogo.
          </div>
        </div>
      ) : null}

      <section id="catalogo" className="container-page scroll-mt-24 py-14 lg:py-20">
        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">
              Catálogo
            </p>
            <h2 className="mt-2 font-display text-4xl text-primary-900">
              Obras disponibles
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              Cada original es pieza única. Los sets combinados descuentan el
              stock real de cada lámina o dibujo incluido.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs text-tertiary-500">
            <span className="size-2 animate-pulse rounded-full bg-success-500" aria-hidden />
            Stock actualizado en cada reserva
          </p>
        </div>

        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogSection />
        </Suspense>
      </section>

      <section id="como-funciona" className="scroll-mt-24 border-y border-border bg-secondary-100/70">
        <div className="container-page py-14 lg:py-18">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">
              Cómo funciona
            </p>
            <h2 className="mt-2 font-display text-4xl text-primary-900">
              De la reserva a tu pared
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Sin pasarela de pago: reservás online, coordinamos el día de
              entrega y abonás al retirar.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-900 text-secondary-50">
                    <step.icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-display text-3xl text-tertiary-300">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl text-primary-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-muted">
            ¿Ya reservaste?{" "}
            <Link
              href="/mis-pedidos"
              className="font-medium text-accent-700 hover:text-accent-800"
            >
              Buscá tu pedido
            </Link>{" "}
            con tu email y teléfono.
          </p>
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
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="card overflow-hidden">
          <div className="aspect-[4/3] animate-pulse bg-secondary-200" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 animate-pulse rounded bg-secondary-200" />
            <div className="h-3 w-full animate-pulse rounded bg-secondary-100" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-secondary-100" />
            <div className="mt-5 h-11 w-full animate-pulse rounded-full bg-secondary-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
