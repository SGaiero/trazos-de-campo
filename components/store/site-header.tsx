"use client";

import { ArrowUpRight, ClipboardList } from "lucide-react";
import Link from "next/link";
import { CartButton } from "@/components/store/cart-button";
import { Logo } from "@/components/ui/logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-6 text-sm font-medium text-primary-800 lg:flex xl:gap-7">
          <Link href="/#catalogo" className="transition-colors hover:text-accent-700">
            Catálogo
          </Link>
          <Link href="/#como-funciona" className="transition-colors hover:text-accent-700">
            Cómo funciona
          </Link>
          <Link href="/#contacto" className="transition-colors hover:text-accent-700">
            Contacto
          </Link>
          <Link
            href="/mis-pedidos"
            className="group ml-1 inline-flex items-center gap-2 rounded-full border border-primary-200/80 bg-surface py-1 pl-1 pr-3 text-xs font-semibold text-primary-800 shadow-soft transition-all hover:border-primary-300 hover:bg-primary-50 hover:shadow-lift"
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-primary-900 text-secondary-100">
              <ClipboardList className="size-3.5" aria-hidden />
            </span>
            Mis pedidos
            <ArrowUpRight
              className="size-3.5 text-tertiary-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/mis-pedidos"
            aria-label="Mis pedidos"
            title="Mis pedidos"
            className="inline-flex size-10 items-center justify-center rounded-full bg-primary-900 text-secondary-100 shadow-soft transition-colors hover:bg-primary-800 lg:hidden"
          >
            <ClipboardList className="size-4" aria-hidden />
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
