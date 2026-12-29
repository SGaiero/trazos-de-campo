import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CatalogExplorer } from "@/components/store/catalog-explorer";
import { CommissionForm } from "@/components/store/commission-form";
import {
  BirdMotif,
  BotanicalDivider,
  BotanicalSprig,
  ChanterelleMotif,
  FeatherMotif,
  FernFrondMotif,
  FlyingBirdsMotif,
  MushroomMotif,
  PatagonianHorizon,
  SketchUnderline,
  SteppeFlowerSprig,
  SteppeGrassMotif,
  WildflowerMotif,
} from "@/components/store/field-motifs";
import { siteConfig } from "@/lib/config";
import { getCatalog } from "@/lib/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Trazos de campo — Martina Haneck",
  description:
    "Láminas, calendario 2027 y dibujos por encargo hechos a mano en Junín de los Andes.",
};

const FIELD_PILLARS = [
  { label: "Hongos", Icon: MushroomMotif },
  { label: "Aves", Icon: BirdMotif },
  { label: "Flores", Icon: WildflowerMotif },
] as const;

export default function HomePage() {
  const calendarWhatsapp = `https://wa.me/${siteConfig.contact.phone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
    "Hola Martina! Quiero reservar el Calendario 2027 — Especies de la Patagonia.",
  )}`;

  return (
    <>
      {/* Hero inspirado en un cuaderno de campo de la estepa patagónica */}
      <section className="relative overflow-hidden">
        <div className="container-page relative py-20 text-center sm:py-28">
          {/* Ilustraciones botánicas y de fauna sutiles (las de arriba solo en compu para no recargar el celu) */}
          <BotanicalSprig className="pointer-events-none absolute -left-4 top-10 hidden w-28 -rotate-12 text-tertiary-400/50 lg:block xl:left-2" />
          <FlyingBirdsMotif className="pointer-events-none absolute right-10 top-12 hidden w-24 text-primary-700/35 sm:block lg:right-20 xl:w-28" />
          <BirdMotif className="pointer-events-none absolute left-20 top-16 hidden w-10 rotate-6 text-primary-600/35 md:block lg:left-28" />
          <MushroomMotif className="pointer-events-none absolute bottom-10 left-3 w-9 -rotate-6 text-accent-500/45 sm:bottom-12 sm:w-10 lg:bottom-14 lg:left-14 lg:w-12 xl:left-24" />
          <SteppeGrassMotif className="pointer-events-none absolute bottom-6 right-12 w-12 text-tertiary-500/40 sm:bottom-10 sm:left-28 sm:right-auto sm:w-14 xl:w-16" />
          <FernFrondMotif className="pointer-events-none absolute -right-2 bottom-8 w-12 rotate-12 text-tertiary-400/45 sm:w-16 lg:-right-2 lg:bottom-10 lg:w-20 xl:right-6" />
          <ChanterelleMotif className="pointer-events-none absolute bottom-14 right-24 hidden w-14 text-accent-500/40 xl:block" />

          <span className="inline-flex items-center gap-2 rounded-full border border-tertiary-200 bg-surface/80 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-tertiary-700 shadow-xs backdrop-blur-xs">
            <span className="size-1.5 rounded-full bg-accent-500" aria-hidden />
            Junín de los Andes · Patagonia Argentina
          </span>

          <h1 className="mx-auto mt-6 max-w-2xl font-display text-5xl font-normal tracking-tight text-primary-900 sm:text-6xl lg:text-7xl">
            {siteConfig.name}
          </h1>

          <div className="mx-auto mt-3 inline-flex flex-col items-center">
            <p className="font-display text-xl italic text-accent-600 sm:text-2xl">
              Martina Haneck
            </p>
            <SketchUnderline className="mt-1 h-2.5 w-36 text-accent-400/75" />
          </div>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Ilustraciones hechas a mano inspiradas en el campo del sur, su
            estepa y las especies que la habitan.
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
              className="inline-flex h-11 items-center justify-center rounded-full border border-tertiary-300 bg-surface/75 px-6 text-sm font-medium text-tertiary-800 transition-colors hover:border-tertiary-400 hover:bg-tertiary-100"
            >
              Explorar láminas
            </Link>
          </div>

          {/* Tira sutil de los 4 universos de Martina */}
          <div className="mx-auto mt-10 flex max-w-lg flex-wrap items-center justify-center gap-x-6 gap-y-3 text-tertiary-600">
            {FIELD_PILLARS.map(({ label, Icon }) => (
              <div
                key={label}
                className="group inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em]"
              >
                <Icon className="size-5 text-accent-600/80 transition-transform duration-300 group-hover:-translate-y-0.5" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Horizonte de la estepa patagónica y matas de coirón */}
        <PatagonianHorizon className="pointer-events-none mx-auto -mt-4 h-16 w-full max-w-7xl text-tertiary-500 sm:h-24" />
      </section>

      {/* Destacado de temporada · Calendario 2027 */}
      <section
        id="calendario"
        className="container-page relative scroll-mt-24 py-14 sm:py-16"
      >
        {/* Detalles sutiles de cuaderno de campo */}
        <SteppeFlowerSprig className="pointer-events-none absolute -right-1 top-4 w-11 rotate-6 text-tertiary-400/45 sm:w-14 lg:-right-2 lg:top-8 lg:w-16 xl:right-4" />
        <FlyingBirdsMotif className="pointer-events-none absolute right-10 top-6 w-14 text-accent-500/35 sm:right-24 sm:top-10 sm:w-20" />

        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tertiary-600">
          Destacado de temporada
        </p>
        <h2 className="mt-2 font-display text-4xl font-normal text-primary-900 sm:text-5xl">
          Calendario 2027
        </h2>

        <div className="relative mt-8 grid items-center gap-8 overflow-hidden rounded-[2rem] border border-tertiary-200/80 bg-tertiary-100/70 p-5 sm:gap-10 sm:p-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:p-12">
          <FeatherMotif className="pointer-events-none absolute right-4 top-4 w-9 rotate-12 text-tertiary-500/35 sm:right-6 sm:top-6 sm:w-12" />
          <BirdMotif className="pointer-events-none absolute bottom-3 right-4 w-9 text-accent-500/35 sm:bottom-4 sm:right-8 sm:w-11" />

          <div className="relative flex flex-col items-center justify-center rounded-2xl bg-secondary-400/30 px-5 pb-6 pt-12 sm:px-8 sm:pb-8 sm:pt-14">
            <span className="absolute left-4 top-4 rounded-full bg-accent-500 px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
              Edición 2027
            </span>

            <div className="w-full max-w-[270px] rounded-2xl border border-secondary-300 bg-surface p-4 text-center shadow-soft sm:p-5">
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
                <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.16em] text-tertiary-500">
                  Flora · Fauna · Hongos
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-600">
              Único modelo · 12 meses ilustrados
            </p>
            <h3 className="mt-2 text-pretty font-display text-2xl font-normal leading-tight text-primary-900 sm:text-3xl lg:text-4xl">
              Calendario 2027 — Especies de la Patagonia
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-800/80">
              Un único calendario ilustrado con temáticas de la naturaleza,
              orientado a las especies de la Patagonia. Cada mes acompaña tus
              días con una ilustración hecha a mano con lápices de colores.
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-primary-800 sm:text-sm">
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

            <div className="mt-8 flex flex-col gap-4 border-t border-tertiary-200/80 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tertiary-600">
                  Precio
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-display text-3xl text-primary-900">
                    $30.000
                  </span>
                  <span className="text-xs font-medium uppercase tracking-wider text-tertiary-600">
                    ARS
                  </span>
                </div>
              </div>

              <a
                href={calendarWhatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-tertiary-600 px-6 text-sm font-medium text-white transition-colors hover:bg-tertiary-700 sm:w-auto"
              >
                Agregar al carrito
              </a>
            </div>
          </div>
        </div>
      </section>

      <BotanicalDivider motif="bird" className="my-2" />

      {!isSupabaseConfigured() ? (
        <div className="container-page pb-6 pt-6">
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
        className="container-page relative scroll-mt-24 py-14 sm:py-16"
      >
        {/* Motivos sutiles acompañando el encabezado del catálogo */}
        <ChanterelleMotif className="pointer-events-none absolute right-3 top-10 w-10 text-accent-500/40 sm:right-10 sm:w-14 lg:right-16" />
        <WildflowerMotif className="pointer-events-none absolute right-14 top-12 w-8 rotate-12 text-tertiary-500/40 sm:right-28 sm:top-14 sm:w-10 lg:right-36" />
        <SteppeGrassMotif className="pointer-events-none absolute bottom-4 right-4 w-12 text-tertiary-400/40 sm:bottom-6 sm:right-6 sm:w-16" />

        <div className="mb-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-600">
            Disponibles ahora
          </p>
          <h2 className="mt-2 font-display text-4xl font-normal text-primary-900 sm:text-5xl">
            Láminas
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Láminas ilustradas a mano inspiradas en la flora, fauna y hongos del
            sur, listas para enmarcar.
          </p>
        </div>

        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogSection />
        </Suspense>
      </section>

      <BotanicalDivider motif="mushroom" className="my-2" />

      {/* A pedido · Dibujos por encargo */}
      <section
        id="encargos"
        className="container-page relative scroll-mt-24 py-14 sm:py-16"
      >
        <FernFrondMotif className="pointer-events-none absolute -left-2 bottom-2 w-12 -rotate-12 text-tertiary-400/35 sm:w-14 lg:bottom-12 lg:w-16 xl:-left-6" />
        <FlyingBirdsMotif className="pointer-events-none absolute right-3 top-6 w-14 text-primary-700/30 sm:right-10 sm:top-8 sm:w-20" />

        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tertiary-600">
              A pedido
            </p>
            <h2 className="mt-2 font-display text-4xl font-normal text-primary-900 sm:text-5xl">
              Dibujos por encargo
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Realizo ilustraciones hechas a mano en lápices de colores y
              grafito sobre papel de calidad. Puede ser un ave, hongos, flora
              silvestre o tu mascota.
            </p>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-tertiary-500">
              Completá el formulario para armar tu consulta y enviámela directo
              por WhatsApp sin compromiso.
            </p>

            {/* Nota tipo cuaderno de campo */}
            <div className="mt-7 flex items-center gap-4 rounded-2xl border border-border/80 bg-surface/70 p-4 shadow-xs backdrop-blur-xs">
              <div className="flex shrink-0 -space-x-2 text-accent-600/85">
                <BirdMotif className="size-8" />
                <MushroomMotif className="size-8 text-tertiary-600/85" />
                <FeatherMotif className="size-7 text-primary-700/75" />
              </div>
              <p className="font-display text-sm italic leading-snug text-primary-800">
                &ldquo;Cada trazo nace observando el sonido y los detalles de
                la estepa patagónica.&rdquo;
              </p>
            </div>
          </div>

          <CommissionForm />
        </div>
      </section>

      <BotanicalDivider motif="feather" className="my-2" />

      {/* Mini presentación de la artista */}
      <section
        id="sobre-martina"
        className="container-page relative scroll-mt-24 py-14 sm:py-16"
      >
        <SteppeFlowerSprig className="pointer-events-none absolute -right-1 bottom-6 w-10 rotate-6 text-tertiary-400/40 sm:right-2 sm:w-14" />
        <MushroomMotif className="pointer-events-none absolute left-2 top-8 w-8 -rotate-6 text-accent-500/40 sm:left-4 sm:w-11" />

        <div className="mx-auto max-w-3xl rounded-[2rem] border border-border/80 bg-surface/75 p-6 shadow-xs backdrop-blur-xs sm:p-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            <div
              aria-hidden
              className="flex size-20 shrink-0 items-center justify-center rounded-full border border-tertiary-200 bg-secondary-100/80 text-accent-600 sm:size-24"
            >
              <span className="font-display text-2xl italic tracking-tight text-primary-800 sm:text-3xl">
                MH
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-600">
                Sobre la artista
              </p>
              <h2 className="mt-1 font-display text-3xl font-normal text-primary-900 sm:text-4xl">
                Martina Haneck
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
                enim ad minim veniam, quis nostrud exercitation ullamco laboris
                nisi ut aliquip ex ea commodo consequat.
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Duis aute irure dolor in reprehenderit in voluptate velit esse
                cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
                cupidatat non proident, sunt in culpa qui officia deserunt
                mollit anim id est laborum.
              </p>
            </div>
          </div>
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
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border/80 bg-surface"
        >
          <div className="aspect-[3/4] animate-pulse bg-secondary-100" />
          <div className="space-y-2.5 p-4">
            <div className="h-3 w-16 animate-pulse rounded bg-secondary-200" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-secondary-200" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-secondary-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
