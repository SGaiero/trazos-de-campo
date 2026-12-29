"use client";

import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { CartButton } from "@/components/store/cart-button";
import { siteConfig } from "@/lib/config";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group inline-flex flex-col leading-none">
          <span className="font-display text-xl font-medium tracking-tight text-primary-900 transition-opacity group-hover:opacity-80">
            {siteConfig.name}
          </span>
          <span className="mt-1 text-[10px] font-medium tracking-wide text-tertiary-500">
            Martina Haneck
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-xs font-medium text-primary-800 md:flex">
          <Link href="/#calendario" className="transition-colors hover:text-primary-900">
            Calendario
          </Link>
          <Link href="/#catalogo" className="transition-colors hover:text-primary-900">
            Láminas
          </Link>
          <Link href="/#encargos" className="transition-colors hover:text-primary-900">
            Por encargo
          </Link>
          <Link href="/#sobre-martina" className="transition-colors hover:text-primary-900">
            Sobre mí
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/mis-pedidos"
            aria-label="Mis pedidos"
            title="Mis pedidos"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-primary-800 transition-colors hover:border-primary-300 hover:bg-secondary-100"
          >
            <ClipboardList className="size-4" aria-hidden />
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
