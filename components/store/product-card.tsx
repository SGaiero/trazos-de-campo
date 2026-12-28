"use client";

import { ChevronLeft, ChevronRight, PenTool, Plus } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useCart } from "@/components/store/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCents, formatDayKey } from "@/lib/utils/format";
import type { CatalogItem, CatalogImage as ProductImage } from "@/lib/types/domain";

export function ProductCard({ item }: { item: CatalogItem }) {
  const { addItem } = useCart();
  const coverImage = item.images[0];
  const isOutOfStock = item.availableStock <= 0;
  const isReleased = item.released;
  const canAdd = isReleased && !isOutOfStock;
  const kindLabel =
    item.kind === "combo"
      ? "Set"
      : item.artworkType === "original"
        ? "Original"
        : item.artworkType === "print"
          ? "Lámina"
          : "Obra";

  return (
    <article className="group card flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary-200">
        <ProductCardCarousel images={item.images} name={item.name} />

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
          <Badge tone={item.kind === "combo" || item.artworkType === "original" ? "accent" : "neutral"}>
            {kindLabel}
          </Badge>
          {item.framed ? <Badge tone="neutral">Enmarcado</Badge> : null}
          {!isReleased ? (
            <Badge tone="warning">Próximamente</Badge>
          ) : isOutOfStock ? (
            <Badge tone="danger">Agotado</Badge>
          ) : item.artworkType === "original" && item.availableStock === 1 ? (
            <Badge tone="warning">Pieza única</Badge>
          ) : item.availableStock <= 5 ? (
            <Badge tone="warning">Últimas {item.availableStock}</Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 font-display text-xl leading-tight text-primary-900">
            {item.name}
          </h3>
          <p className="shrink-0 text-lg font-semibold text-primary-900">
            {formatCents(item.priceCents)}
          </p>
        </div>

        {(item.technique || item.dimensions) ? (
          <p className="mt-1.5 text-xs font-medium text-tertiary-600">
            {[item.technique, item.dimensions].filter(Boolean).join(" · ")}
          </p>
        ) : null}

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {item.description}
        </p>

        {item.kind === "combo" && item.components.length > 0 ? (
          <ul className="mt-3 space-y-1 text-xs text-tertiary-600">
            {item.components.map((component) => (
              <li key={component.id} className="flex items-center gap-1.5">
                <span
                  className="size-1 rounded-full bg-accent-500"
                  aria-hidden
                />
                {component.quantity}× {component.name}
              </li>
            ))}
          </ul>
        ) : null}

        {!isReleased ? (
          <p className="mt-3 rounded-xl bg-warning-50 px-3 py-2 text-xs text-warning-700">
            Disponible a partir del {formatDayKey(item.availableFrom)}.
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <Button
            className="w-full"
            disabled={!canAdd}
            onClick={() =>
              addItem({
                id: item.id,
                slug: item.slug,
                name: item.name,
                kind: item.kind,
                priceCents: item.priceCents,
                imageUrl: coverImage?.url ?? null,
                availableStock: item.availableStock,
              })
            }
          >
            <Plus className="size-4" aria-hidden />
            {!isReleased
              ? "Aún no disponible"
              : isOutOfStock
                ? "Sin stock"
                : "Agregar al carrito"}
          </Button>
        </div>
      </div>
    </article>
  );
}

function ProductCardCarousel({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = images.length;

  function handleScroll() {
    const el = scrollRef.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    if (index !== activeIndex) {
      setActiveIndex(Math.min(total - 1, Math.max(0, index)));
    }
  }

  function scrollToIndex(index: number) {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = Math.min(total - 1, Math.max(0, index));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
    setActiveIndex(clamped);
  }

  if (total === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-gradient-to-br from-secondary-200 to-secondary-400 text-primary-600">
        <PenTool className="size-14" aria-hidden />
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
        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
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

      {/* Contador estilo Instagram arriba a la derecha */}
      <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
        {activeIndex + 1}/{total}
      </span>

      {/* Flecha izquierda */}
      {activeIndex > 0 ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            scrollToIndex(activeIndex - 1);
          }}
          aria-label="Foto anterior"
          className="absolute left-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-primary-900 shadow-md backdrop-blur-xs transition-opacity hover:bg-white sm:opacity-0 sm:group-hover/carousel:opacity-100"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
      ) : null}

      {/* Flecha derecha */}
      {activeIndex < total - 1 ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            scrollToIndex(activeIndex + 1);
          }}
          aria-label="Foto siguiente"
          className="absolute right-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-primary-900 shadow-md backdrop-blur-xs transition-opacity hover:bg-white sm:opacity-0 sm:group-hover/carousel:opacity-100"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      ) : null}

      {/* Indicadores (puntitos) inferiores estilo Instagram */}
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
