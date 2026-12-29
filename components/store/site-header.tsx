"use client";

import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { CartButton } from "@/components/store/cart-button";
import { siteConfig } from "@/lib/config";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-primary-800/80 bg-primary-900/95 text-secondary-50 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group inline-flex flex-col leading-none">
          <span className="font-display text-xl font-medium tracking-tight text-secondary-50 transition-opacity group-hover:opacity-85">
            {siteConfig.name}
          </span>
          <span className="mt-1 text-[10px] font-medium tracking-wide text-accent-300">
            Martina Haneck
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-xs font-medium text-secondary-100/85 md:flex">
          <Link href="/#calendario" className="transition-colors hover:text-white">
            Calendario 2027
          </Link>
          <Link href="/#catalogo" className="transition-colors hover:text-white">
            Láminas
          </Link>
          <Link href="/#encargos" className="transition-colors hover:text-white">
            Por encargo
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/mis-pedidos"
            aria-label="Mis pedidos"
            title="Mis pedidos"
            className="inline-flex size-9 items-center justify-center rounded-full border border-secondary-100/25 bg-primary-800 text-secondary-50 transition-colors hover:border-secondary-100/50 hover:bg-primary-700"
          >
            <ClipboardList className="size-4" aria-hidden />
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
