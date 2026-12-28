import type { Metadata } from "next";
import { connection } from "next/server";
import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BoardSkeleton } from "@/components/admin/admin-skeletons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { OrdersBoard } from "@/components/admin/orders-board";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { getOrders } from "@/lib/data/orders";

export const metadata: Metadata = { title: "Pedidos" };

export default function AdminOrdersPage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Producción"
        title="Pedidos"
        description="Arrastrá cada tarjeta para cambiar su estado. Cancelar devuelve el stock; borrar elimina el pedido y lo descuenta de economía."
        actions={
          <Link href="/admin/orders" className={buttonStyles("outline", "md")}>
            <RefreshCw className="size-4" aria-hidden />
            Actualizar
          </Link>
        }
      />
      <Suspense fallback={<BoardSkeleton />}>
        <OrdersContent />
      </Suspense>
    </div>
  );
}

async function OrdersContent() {
  await connection();
  const orders = await getOrders(siteConfig.admin.ordersLimit);

  return <OrdersBoard orders={orders} />;
}
