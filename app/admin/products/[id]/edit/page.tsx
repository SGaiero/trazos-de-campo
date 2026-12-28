import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProductForm } from "@/components/admin/product-form";
import { buttonStyles } from "@/components/ui/button";
import { getProductEditorData } from "@/lib/data/products";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Editar producto" };

export default function EditProductPage({ params }: PageProps) {
  return (
    <Suspense fallback={<EditProductSkeleton />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}

async function EditProductContent({ params }: PageProps) {
  await connection();
  const { id } = await params;

  const { product, cookieOptions } = await getProductEditorData(id);

  if (!product) notFound();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catálogo"
        title={product.name}
        description="Editá la información pública, ficha técnica, stock y composición del set. Los pedidos ya creados conservan sus precios y costos originales."
        actions={
          <Link href="/admin/products" className={buttonStyles("ghost", "md")}>
            <ArrowLeft className="size-4" aria-hidden />
            Volver
          </Link>
        }
      />

      <ProductForm
        product={product}
        cookieOptions={cookieOptions}
        defaultAvailableFrom={product.availableFrom}
      />
    </div>
  );
}

function EditProductSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-16 w-64 animate-pulse rounded-2xl bg-secondary-200" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-6">
          <div className="card h-72 animate-pulse bg-secondary-100" />
          <div className="card h-64 animate-pulse bg-secondary-100" />
        </div>
        <div className="card h-80 animate-pulse bg-secondary-100" />
      </div>
    </div>
  );
}
