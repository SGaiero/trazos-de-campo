import type { Metadata } from "next";
import { connection } from "next/server";
import { Palette, Layers, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import {
  StatsGridSkeleton,
  TableSkeleton,
} from "@/components/admin/admin-skeletons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProductsTable } from "@/components/admin/products-table";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { siteConfig } from "@/lib/config";
import { getAdminProducts } from "@/lib/data/products";
import { businessDateKey } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Obras y láminas" };

export default function AdminProductsPage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Catálogo"
        title="Obras y láminas"
        description="Gestioná dibujos originales, láminas y sets combinados, con su stock, precios, costos, técnica y medidas."
        actions={
          <Link href="/admin/products/new" className={buttonStyles("primary", "md")}>
            <Plus className="size-4" aria-hidden />
            Nueva obra
          </Link>
        }
      />

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsContent />
      </Suspense>

      <p className="mt-4 text-xs text-tertiary-500">
        Archivar oculta la obra del catálogo conservando su historial. Borrar la
        elimina definitivamente sin tocar pedidos ni movimientos. Una obra que
        siga siendo parte de un set no se puede borrar.
      </p>
    </div>
  );
}

function ProductsSkeleton() {
  return (
    <>
      <StatsGridSkeleton />
      <TableSkeleton className="mt-6" rows={6} />
    </>
  );
}

async function ProductsContent() {
  await connection();
  const products = await getAdminProducts();
  const today = businessDateKey(new Date());

  const activeCount = products.filter((product) => product.isActive).length;
  const pieceCount = products.filter((product) => product.kind === "cookie").length;
  const setCount = products.filter((product) => product.kind === "combo").length;
  const lowStock = products.filter(
    (product) =>
      product.isActive &&
      product.availableStock <= siteConfig.admin.lowStockThreshold,
  ).length;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total catálogo"
          value={String(products.length)}
          hint={`${activeCount} activos · ${products.length - activeCount} archivados`}
          icon={<Palette className="size-4" aria-hidden />}
        />
        <StatCard
          label="Obras / láminas"
          value={String(pieceCount)}
          hint="Con stock propio y auditable"
          icon={<Palette className="size-4" aria-hidden />}
        />
        <StatCard
          label="Sets"
          value={String(setCount)}
          hint="Stock derivado de sus obras"
          icon={<Layers className="size-4" aria-hidden />}
        />
        <StatCard
          label="Stock bajo"
          value={String(lowStock)}
          hint={`Activos con ${siteConfig.admin.lowStockThreshold} unidades o menos`}
          tone={lowStock > 0 ? "negative" : "positive"}
        />
      </div>

      {products.length === 0 ? (
        <EmptyState
          className="mt-6"
          title="Todavía no hay obras cargadas"
          description="Empezá cargando una lámina o un dibujo original. Después podés agruparlos en sets sin duplicar stock."
          action={
            <Link href="/admin/products/new" className={buttonStyles("primary", "md")}>
              <Plus className="size-4" aria-hidden />
              Cargar la primera
            </Link>
          }
        />
      ) : (
        <ProductsTable products={products} today={today} />
      )}
    </>
  );
}
