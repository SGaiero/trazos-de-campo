import type { Metadata } from "next";
import { ClipboardList, Palette } from "lucide-react";
import Link from "next/link";
import { OrderLookupForm } from "@/components/store/order-lookup-form";
import { SavedOrders } from "@/components/store/saved-orders";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Mis pedidos",
  description:
    "Recuperá tus reservas con el email y el teléfono que usaste al reservar.",
  robots: { index: false, follow: false },
};

export default function MyOrdersPage() {
  return (
    <div className="container-page max-w-3xl py-10 lg:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 hover:text-accent-700"
      >
        <Palette className="size-3.5" aria-hidden />
        {siteConfig.name}
      </Link>

      <div className="mt-5">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-700">
          <ClipboardList className="size-3.5" aria-hidden />
          Tus reservas
        </p>
        <h1 className="mt-1.5 font-display text-3xl text-primary-900 sm:text-4xl">
          Mis pedidos
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Buscá tus pedidos con el email y el teléfono que usaste al reservar.
          Funciona desde cualquier dispositivo, sin cuenta ni contraseña.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        <SavedOrders />
        <OrderLookupForm />
      </div>

      <p className="mt-8 text-center text-xs leading-relaxed text-tertiary-500">
        ¿No encontrás tu pedido?{" "}
        <Link
          href="/#contacto"
          className="font-medium text-accent-700 hover:text-accent-800"
        >
          Escribinos
        </Link>{" "}
        con tu nombre y la fecha de retiro y lo buscamos.
      </p>
    </div>
  );
}
