import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProductForm } from "@/components/admin/product-form";
import { buttonStyles } from "@/components/ui/button";
import { getProductEditorData } from "@/lib/data/products";
import { businessDateKey } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Nuevo producto" };

export default function NewProductPage() {
  return (
    <div>
      <AdminPageHeader
        eyebrow="Catálogo"
        title="Nuevo producto"
        description="Cargá una cookie individual o armá un combo con las cookies existentes. El stock inicial de una cookie se registra como movimiento auditado."
        actions={
          <Link href="/admin/products" className={buttonStyles("ghost", "md")}>
            <ArrowLeft className="size-4" aria-hidden />
            Volver
          </Link>
        }
      />

      <Suspense
        fallback={
          <div className="card h-96 animate-pulse bg-secondary-100" />
        }
      >
        <NewProductContent />
      </Suspense>
    </div>
  );
}

async function NewProductContent() {
  await connection();
  const { cookieOptions } = await getProductEditorData();
  const today = businessDateKey(new Date());

  return (
    <ProductForm
      product={null}
      cookieOptions={cookieOptions}
      defaultAvailableFrom={today}
    />
  );
}
