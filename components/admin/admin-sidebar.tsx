"use client";

import {
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Palette,
  LayoutDashboard,
  LogOut,
  Store,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils/cn";
import { Logo } from "@/components/ui/logo";

const NAV = [
  { href: "/admin", label: "Panel", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Pedidos", icon: ClipboardList },
  { href: "/admin/calendar", label: "Calendario", icon: CalendarDays },
  { href: "/admin/products", label: "Productos", icon: Palette },
  { href: "/admin/availability", label: "Disponibilidad", icon: CalendarClock },
  { href: "/admin/finance", label: "Economía", icon: Wallet },
] as const;

function NavLinks({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-secondary-100/10 text-secondary-50"
                  : "text-secondary-300/70 hover:bg-secondary-100/5 hover:text-secondary-100",
              )}
            >
              <item.icon className="size-4" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 border-t border-secondary-100/10 pt-4">
        <div className="px-3">
          <p className="truncate text-xs font-medium text-secondary-200">{email}</p>
          <p className="text-[11px] text-secondary-400">Sesión de administración</p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-secondary-300/70 transition-colors hover:bg-secondary-100/5 hover:text-secondary-100"
        >
          <Store className="size-4" aria-hidden />
          Ver tienda
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-secondary-300/70 transition-colors hover:bg-danger-500/10 hover:text-danger-200"
          >
            <LogOut className="size-4" aria-hidden />
            Cerrar sesión
          </button>
        </form>
      </div>
    </>
  );
}

export function AdminSidebar({ email }: { email: string }) {
  return (
    <>
      <aside className="sticky top-0 hidden h-screen flex-col bg-primary-950 px-4 py-6 lg:flex">
        <div className="mb-8 px-2">
          <Logo href="/admin" inverted />
          <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-secondary-400">
            Panel de gestión
          </p>
        </div>
        <NavLinks email={email} />
      </aside>

      <header className="sticky top-0 z-30 border-b border-border bg-primary-950 px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between">
          <Logo href="/admin" inverted />
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-full border border-secondary-100/20 px-3 py-1.5 text-xs text-secondary-200"
            >
              <LogOut className="size-3.5" aria-hidden />
              Salir
            </button>
          </form>
        </div>
        <nav className="no-scrollbar mt-3 flex gap-1 overflow-x-auto">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-secondary-200/80 hover:bg-secondary-100/10"
            >
              <item.icon className="size-3.5" aria-hidden />
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
