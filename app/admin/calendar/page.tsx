import type { Metadata } from "next";
import { connection } from "next/server";
import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/admin/admin-skeletons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ReservationsCalendar } from "@/components/admin/reservations-calendar";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { getReservations, pickupWindow } from "@/lib/data/orders";

export const metadata: Metadata = { title: "Calendario" };

export default function AdminCalendarPage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Agenda"
        title="Calendario de reservas"
        description="Todas las reservas confirmadas, organizadas por día de retiro."
        actions={
          <Link href="/admin/availability" className={buttonStyles("outline", "md")}>
            <CalendarClock className="size-4" aria-hidden />
            Configurar días de retiro
          </Link>
        }
      />
      <Suspense fallback={<PanelSkeleton className="h-[32rem]" />}>
        <CalendarContent />
      </Suspense>
    </div>
  );
}

async function CalendarContent() {
  await connection();
  const window = pickupWindow(siteConfig.admin.calendarDays, {
    fromStartOfDay: true,
  });
  // Incluimos entregados para que el total del mes siga reflejando lo que se
  // ganó cada día aunque el pedido ya esté marcado como entregado.
  const reservations = await getReservations(window.from, window.to, {
    includeDelivered: true,
  });

  return <ReservationsCalendar reservations={reservations} />;
}
