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

export const metadata: Metadata = { title: "Productos" };

export default function AdminProductsPage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Catálogo"
        title="Productos"
        description="Gestioná cookies y combos, su stock, precios, costos y fecha de lanzamiento. Los combos descuentan stock de sus componentes en cada venta."
        actions={
          <Link href="/admin/products/new" className={buttonStyles("primary", "md")}>
            <Plus className="size-4" aria-hidden />
            Nuevo producto
          </Link>
        }
      />

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsContent />
      </Suspense>

      <p className="mt-4 text-xs text-tertiary-500">
        Archivar lo oculta del catálogo conservando su historial. Borrar lo
        elimina definitivamente sin tocar pedidos ni movimientos: se conservan
        los snapshots y solo se desvincula el producto. Una cookie que siga
        siendo componente de un combo no se puede borrar. El stock de un combo
        se calcula como el mínimo de sus componentes dividido por la cantidad
        requerida.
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
  const cookieCount = products.filter((product) => product.kind === "cookie").length;
  const comboCount = products.filter((product) => product.kind === "combo").length;
  const lowStock = products.filter(
    (product) =>
      product.isActive &&
      product.availableStock <= siteConfig.admin.lowStockThreshold,
  ).length;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Productos"
          value={String(products.length)}
          hint={`${activeCount} activos · ${products.length - activeCount} archivados`}
          icon={<Palette className="size-4" aria-hidden />}
        />
        <StatCard
          label="Cookies"
          value={String(cookieCount)}
          hint="Con stock propio y auditable"
          icon={<Palette className="size-4" aria-hidden />}
        />
        <StatCard
          label="Combos"
          value={String(comboCount)}
          hint="Stock derivado de sus componentes"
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
          title="Todavía no hay productos"
          description="Empezá cargando una cookie individual. Después podés combinarlas en combos sin duplicar stock."
          action={
            <Link href="/admin/products/new" className={buttonStyles("primary", "md")}>
              <Plus className="size-4" aria-hidden />
              Crear el primero
            </Link>
          }
        />
      ) : (
        <ProductsTable products={products} today={today} />
      )}
    </>
  );
}
