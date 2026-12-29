"use client";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Palette,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/store/cart-provider";
import { FlyingBirdLoader } from "@/components/store/field-motifs";
import { formatCents, formatDayKey } from "@/lib/utils/format";
import type {
  CatalogItem,
  CatalogImage as ProductImage,
} from "@/lib/types/domain";

export function ProductCard({ item }: { item: CatalogItem }) {
  const { addItem } = useCart();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const coverImage = item.images[0];
  const isOutOfStock = item.availableStock <= 0;
  const isReleased = item.released;
  const canAdd = isReleased && !isOutOfStock;
  const hasImages = item.images.length > 0;

  const kickerLabel = item.kind === "combo" ? "SET" : "LÁMINA";

  const specsLine = [
    item.dimensions,
    item.technique,
    item.framed ? "Enmarcado" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  function handleOpenLightbox(index?: number) {
    if (!hasImages) return;
    if (typeof index === "number") setActiveIndex(index);
    setLightboxOpen(true);
  }

  function handleAddToCart() {
    if (!canAdd) return;
    addItem({
      id: item.id,
      slug: item.slug,
      name: item.name,
      kind: item.kind,
      priceCents: item.priceCents,
      imageUrl: coverImage?.url ?? null,
      availableStock: item.availableStock,
    });
  }

  return (
    <>
      <article
        onClick={() => handleOpenLightbox(activeIndex)}
        role={hasImages ? "button" : undefined}
        tabIndex={hasImages ? 0 : undefined}
        onKeyDown={(e) => {
          if (!hasImages) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenLightbox(activeIndex);
          }
        }}
        aria-label={hasImages ? `Ver imagen completa de ${item.name}` : undefined}
        className={[
          "group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft",
          hasImages ? "cursor-pointer" : "",
        ].join(" ")}
      >
        {/* Portada vertical (3:4) sin zoom: muestra el dibujo completo y redondea las 4 esquinas para ocultar bordes oscuros */}
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-secondary-100">
          <ProductCardCarousel
            images={item.images}
            name={item.name}
            activeIndex={activeIndex}
            onIndexChange={setActiveIndex}
          />

          {!isReleased ? (
            <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-warning-700 backdrop-blur-xs">
              Próximamente
            </span>
          ) : isOutOfStock ? (
            <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-danger-700 backdrop-blur-xs">
              Agotado
            </span>
          ) : null}

          {hasImages ? (
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-3 right-3 z-10 flex size-7 items-center justify-center rounded-full bg-white/85 text-neutral-800 opacity-0 shadow-xs backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100"
            >
              <Maximize2 className="size-3.5" />
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-accent-600">
            {kickerLabel}
          </p>

          <h3 className="mt-1 font-display text-lg leading-snug text-primary-900">
            {item.name}
          </h3>

          {specsLine ? (
            <p className="mt-1 line-clamp-2 text-xs text-tertiary-500">{specsLine}</p>
          ) : item.description ? (
            <p className="mt-1 line-clamp-2 text-xs text-tertiary-500">
              {item.description}
            </p>
          ) : null}

          {!isReleased ? (
            <p className="mt-2 text-xs text-warning-700">
              Disponible desde el {formatDayKey(item.availableFrom)}.
            </p>
          ) : null}

          <div className="mt-auto pt-3">
            <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
              <div className="flex items-baseline gap-1">
                <span className="font-display text-base text-primary-900">
                  {formatCents(item.priceCents)}
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-tertiary-400">
                  ARS
                </span>
              </div>

              <button
                type="button"
                disabled={!canAdd}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart();
                }}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full bg-primary-900 px-3.5 text-xs font-medium text-secondary-50 transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:bg-secondary-300 disabled:text-tertiary-500"
              >
                {!isReleased
                  ? "Pronto"
                  : isOutOfStock
                    ? "Agotado"
                    : "Agregar"}
              </button>
            </div>
          </div>
        </div>
      </article>

      {lightboxOpen && hasImages ? (
        <ArtworkLightbox
          images={item.images}
          initialIndex={activeIndex}
          kickerLabel={kickerLabel}
          name={item.name}
          specsLine={specsLine}
          description={item.description}
          priceCents={item.priceCents}
          canAdd={canAdd}
          isReleased={isReleased}
          isOutOfStock={isOutOfStock}
          onClose={() => setLightboxOpen(false)}
          onAddToCart={handleAddToCart}
        />
      ) : null}
    </>
  );
}

function ProductCardCarousel({
  images,
  name,
  activeIndex,
  onIndexChange,
}: {
  images: ProductImage[];
  name: string;
  activeIndex: number;
  onIndexChange: (index: number) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const total = images.length;

  function handleScroll() {
    const el = scrollRef.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.min(total - 1, Math.max(0, index));
    if (clamped !== activeIndex) {
      onIndexChange(clamped);
    }
  }

  function scrollToIndex(index: number) {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = Math.min(total - 1, Math.max(0, index));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
    onIndexChange(clamped);
  }

  if (total === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-secondary-100">
        <div className="flex aspect-[3/4] w-24 items-center justify-center rounded-md border border-border/80 bg-surface text-tertiary-400 shadow-xs">
          <Palette className="size-6 stroke-[1.5]" aria-hidden />
        </div>
      </div>
    );
  }

  if (total === 1) {
    return (
      <Image
        src={images[0].url}
        alt={images[0].alt || name}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover"
      />
    );
  }

  return (
    <div className="group/carousel relative h-full w-full">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth"
      >
        {images.map((image, idx) => (
          <div
            key={`${image.url}-${idx}`}
            className="relative h-full w-full shrink-0 snap-center"
          >
            <Image
              src={image.url}
              alt={image.alt || `${name} (${idx + 1}/${total})`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
        {activeIndex + 1}/{total}
      </span>

      {activeIndex > 0 ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            scrollToIndex(activeIndex - 1);
          }}
          aria-label="Foto anterior"
          className="absolute left-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-md backdrop-blur-xs transition-opacity hover:bg-white sm:opacity-0 sm:group-hover/carousel:opacity-100"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
      ) : null}

      {activeIndex < total - 1 ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            scrollToIndex(activeIndex + 1);
          }}
          aria-label="Foto siguiente"
          className="absolute right-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-md backdrop-blur-xs transition-opacity hover:bg-white sm:opacity-0 sm:group-hover/carousel:opacity-100"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-1.5">
        {images.map((_, idx) => (
          <span
            key={idx}
            className={[
              "h-1.5 rounded-full shadow-xs transition-all duration-200",
              idx === activeIndex ? "w-4 bg-white" : "w-1.5 bg-white/55",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}

function ArtworkLightbox({
  images,
  initialIndex,
  kickerLabel,
  name,
  specsLine,
  description,
  priceCents,
  canAdd,
  isReleased,
  isOutOfStock,
  onClose,
  onAddToCart,
}: {
  images: ProductImage[];
  initialIndex: number;
  kickerLabel: string;
  name: string;
  specsLine: string;
  description: string;
  priceCents: number;
  canAdd: boolean;
  isReleased: boolean;
  isOutOfStock: boolean;
  onClose: () => void;
  onAddToCart: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const total = images.length;
  const current = images[index] ?? images[0];
  const isLoaded = loadedUrl === current.url;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoadedUrl(current.url);
    }
  }, [current.url]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (total > 1 && e.key === "ArrowLeft") {
        setIndex((prev) => (prev - 1 + total) % total);
      }
      if (total > 1 && e.key === "ArrowRight") {
        setIndex((prev) => (prev + 1) % total);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, total]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={name}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista previa"
          className="absolute right-3 top-3 z-20 flex size-9 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-800 shadow-xs transition-colors hover:bg-neutral-100"
        >
          <X className="size-4" aria-hidden />
        </button>

        {/* Contenedor con altura estable para evitar saltos mientras carga la lámina */}
        <div className="relative flex min-h-[42vh] items-center justify-center bg-neutral-100 p-4 sm:p-6 lg:min-h-[60vh]">
          {!isLoaded ? (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <FlyingBirdLoader />
            </div>
          ) : null}

          <div
            className={[
              "overflow-hidden rounded-[22px] transition-opacity duration-300",
              isLoaded ? "opacity-100" : "opacity-0",
            ].join(" ")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              key={current.url}
              src={current.url}
              alt={current.alt || name}
              onLoad={() => setLoadedUrl(current.url)}
              onError={() => setLoadedUrl(current.url)}
              className="block max-h-[55vh] w-auto max-w-full object-contain lg:max-h-[80vh]"
            />
          </div>

          {total > 1 ? (
            <>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev - 1 + total) % total)}
                aria-label="Imagen anterior"
                className="absolute left-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-900 shadow-xs transition-colors hover:bg-white"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % total)}
                aria-label="Imagen siguiente"
                className="absolute right-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-900 shadow-xs transition-colors hover:bg-white"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/65 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                {index + 1} / {total}
              </span>
            </>
          ) : null}
        </div>

        {/* Detalles y botón de compra */}
        <div className="flex flex-col justify-between gap-4 overflow-y-auto p-5 sm:p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
              {kickerLabel}
            </p>
            <h3 className="mt-1 pr-8 font-display text-2xl leading-tight text-primary-900">
              {name}
            </h3>

            {specsLine ? (
              <p className="mt-2 text-xs font-medium text-neutral-600">
                {specsLine}
              </p>
            ) : null}

            {description ? (
              <p className="mt-4 text-sm leading-relaxed text-neutral-600">
                {description}
              </p>
            ) : null}
          </div>

          <div className="border-t border-neutral-200 pt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl text-primary-900">
                {formatCents(priceCents)}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                ARS
              </span>
            </div>

            <button
              type="button"
              disabled={!canAdd}
              onClick={() => {
                onAddToCart();
                onClose();
              }}
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-full bg-primary-900 px-5 text-sm font-medium text-secondary-50 transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:bg-secondary-300 disabled:text-tertiary-500"
            >
              {!isReleased
                ? "Próximamente"
                : isOutOfStock
                  ? "Sin stock"
                  : "Agregar al carrito"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
