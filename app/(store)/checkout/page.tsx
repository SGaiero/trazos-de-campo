import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/store/checkout-form";
import { getAvailableSlots } from "@/lib/data/slots";

export const metadata: Metadata = {
  title: "Reservar pedido",
  description: "Elegí el día de retiro del fin de semana y confirmá tu reserva.",
};

export default function CheckoutPage() {
  return (
    <div className="container-page py-10 lg:py-14">
      <div className="mb-8 max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent-700">
          Reserva
        </p>
        <h1 className="mt-2 font-display text-4xl text-primary-900">
          Casi listo
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Completá tus datos y elegí el día de retiro: sábado o domingo. No se
          cobra nada ahora: coordinamos el pago al entregar.
        </p>
      </div>

      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutSection />
      </Suspense>
    </div>
  );
}

async function CheckoutSection() {
  const slots = await getAvailableSlots();
  return <CheckoutForm slots={slots} />;
}

function CheckoutSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <div className="card h-64 animate-pulse bg-secondary-100" />
        <div className="card h-64 animate-pulse bg-secondary-100" />
      </div>
      <div className="card h-80 animate-pulse bg-secondary-100" />
    </div>
  );
}
