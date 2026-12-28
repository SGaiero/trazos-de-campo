"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { resolveProductImages } from "@/lib/services/product-images";
import {
  PRODUCT_IMAGE_BUCKET,
  productImagePathFromUrl,
} from "@/lib/storage/product-images";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProductKind } from "@/lib/types/domain";
import { logServerError, orderErrorMessage } from "@/lib/utils/errors";
import { pesosToCents, slugify } from "@/lib/utils/format";
import { productIdSchema, productSchema } from "@/lib/validation/schemas";

export type ProductActionState = { error: string } | null;

function splitLines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function revalidateProductPaths() {
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function saveProductAction(
  _previous: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();

  if (!isSupabaseConfigured()) {
    return { error: "Supabase no está configurado." };
  }

  const rawComponents = String(formData.get("components") ?? "[]");
  let components: unknown = [];

  try {
    components = JSON.parse(rawComponents);
  } catch {
    return { error: "La composición del combo es inválida." };
  }

  const rawArtworkType = String(formData.get("artworkType") ?? "").trim();
  const parsed = productSchema.safeParse({
    id: formData.get("id") || undefined,
    kind: formData.get("kind"),
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    cost: formData.get("cost") ?? "0",
    stock: formData.get("stock") || undefined,
    availableFrom: formData.get("availableFrom"),
    isActive: formData.get("isActive") === "on",
    allergens: splitLines(formData.get("allergens")),
    artworkType:
      rawArtworkType === "original" || rawArtworkType === "print"
        ? rawArtworkType
        : null,
    technique: String(formData.get("technique") ?? ""),
    dimensions: String(formData.get("dimensions") ?? ""),
    framed: formData.get("framed") === "on",
    images: [],
    components,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  const input = parsed.data;
  const slug = slugify(input.slug || input.name);

  if (slug.length < 2) {
    return { error: "No pudimos generar un identificador válido." };
  }

  const supabase = await createSupabaseServerClient();
  const isUpdate = Boolean(input.id);
  const priceCents = pesosToCents(input.price);
  const costCents = pesosToCents(input.cost);

  let existingKind: ProductKind | null = null;

  if (isUpdate) {
    const { data: existing, error: existingError } = await supabase
      .from("products")
      .select("kind")
      .eq("id", input.id)
      .maybeSingle();

    if (existingError || !existing) {
      return { error: "La obra ya no existe." };
    }

    existingKind = existing.kind as ProductKind;
  }

  const kind = existingKind ?? input.kind;
  const stock = kind === "cookie" ? (input.stock ?? 0) : null;

  if (kind === "combo" && input.components.length === 0) {
    return { error: "Un set necesita al menos una obra." };
  }

  const imageResolution = await resolveProductImages(supabase, formData);
  if (!imageResolution.ok) {
    return { error: imageResolution.error };
  }

  const finalImages = imageResolution.urls;
  const imageAlt =
    String(formData.get("imageAlt") ?? "").trim() || input.name;

  try {
    let productId = input.id ?? "";

    if (isUpdate) {
      const { error } = await supabase
        .from("products")
        .update({
          name: input.name,
          slug,
          description: input.description ?? "",
          price_cents: priceCents,
          available_from: input.availableFrom,
          is_active: input.isActive,
          allergens: input.allergens,
          artwork_type: input.artworkType ?? null,
          technique: input.technique ?? "",
          dimensions: input.dimensions ?? "",
          framed: Boolean(input.framed),
        })
        .eq("id", productId);

      if (error) return { error: orderErrorMessage(error.message) };
    } else {
      const { data, error } = await supabase
        .from("products")
        .insert({
          kind,
          name: input.name,
          slug,
          description: input.description ?? "",
          price_cents: priceCents,
          stock: kind === "cookie" ? 0 : null,
          available_from: input.availableFrom,
          is_active: input.isActive,
          allergens: input.allergens,
          artwork_type: input.artworkType ?? null,
          technique: input.technique ?? "",
          dimensions: input.dimensions ?? "",
          framed: Boolean(input.framed),
        })
        .select("id")
        .single();

      if (error) return { error: orderErrorMessage(error.message) };
      productId = data.id as string;
    }

    const { error: costError } = await supabase
      .from("product_costs")
      .upsert(
        { product_id: productId, cost_cents: costCents },
        { onConflict: "product_id" },
      );

    if (costError) {
      logServerError("saveProductAction/cost", costError);
      return { error: "No pudimos guardar el costo del producto." };
    }

    if (kind === "cookie") {
      const { error: stockError } = await supabase.rpc("adjust_stock", {
        p_product_id: productId,
        p_new_stock: stock ?? 0,
        p_note: isUpdate
          ? "Ajuste desde el formulario de producto"
          : "Stock inicial",
      });

      if (stockError) return { error: orderErrorMessage(stockError.message) };
    }

    let removedImagePaths: string[] = [];

    if (isUpdate) {
      const { data: previousImages, error: previousImagesError } =
        await supabase
          .from("product_images")
          .select("url")
          .eq("product_id", productId);

      if (previousImagesError) {
        logServerError(
          "saveProductAction/imagesPrevious",
          previousImagesError,
        );
      }

      const keep = new Set(finalImages);
      removedImagePaths = (previousImages ?? [])
        .filter((image) => !keep.has(image.url as string))
        .map((image) => productImagePathFromUrl(image.url as string))
        .filter((path): path is string => Boolean(path));
    }

    const { error: deleteImagesError } = await supabase
      .from("product_images")
      .delete()
      .eq("product_id", productId);

    if (deleteImagesError) {
      logServerError("saveProductAction/imagesDelete", deleteImagesError);
    }

    if (finalImages.length > 0) {
      const { error: imagesError } = await supabase
        .from("product_images")
        .insert(
          finalImages.map((url, index) => ({
            product_id: productId,
            url,
            alt: imageAlt,
            position: index,
          })),
        );

      if (imagesError) {
        logServerError("saveProductAction/images", imagesError);
        return { error: "El producto se guardó, pero las imágenes no." };
      }
    }

    if (removedImagePaths.length > 0) {
      const { error: removeImagesError } = await supabase.storage
        .from(PRODUCT_IMAGE_BUCKET)
        .remove(removedImagePaths);

      if (removeImagesError) {
        logServerError("saveProductAction/imagesCleanup", removeImagesError);
      }
    }

    const { error: deleteCombosError } = await supabase
      .from("combo_items")
      .delete()
      .eq("combo_id", productId);

    if (deleteCombosError) {
      logServerError("saveProductAction/comboDelete", deleteCombosError);
    }

    if (kind === "combo") {
      const { error: comboError } = await supabase.from("combo_items").insert(
        input.components.map((component) => ({
          combo_id: productId,
          component_id: component.productId,
          quantity: component.quantity,
        })),
      );

      if (comboError) {
        logServerError("saveProductAction/combo", comboError);
        return { error: orderErrorMessage(comboError.message) };
      }
    }
  } catch (error) {
    logServerError("saveProductAction", error);
    return { error: "Ocurrió un error inesperado al guardar el producto." };
  }

  revalidateProductPaths();
  redirect("/admin/products");
}

export async function setProductActiveAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "false") === "true";

  if (!id || !isSupabaseConfigured()) return;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("products")
    .update({ is_active: active })
    .eq("id", id);

  if (error) logServerError("setProductActiveAction", error);

  revalidateProductPaths();
}

/**
 * Borra un producto conservando el historial: pedidos y movimientos guardan
 * snapshots y sus FK pasan a SET NULL (migración 20261125000100).
 * Solo se bloquea si el producto sigue siendo componente de un combo.
 */
export async function deleteProductAction(
  _previous: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();

  if (!isSupabaseConfigured()) {
    return { error: "Supabase no está configurado." };
  }

  const parsedId = productIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { error: parsedId.error.issues[0]?.message ?? "Producto inválido." };
  }
  const id = parsedId.data;

  const supabase = await createSupabaseServerClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (productError) {
    logServerError("deleteProductAction/product", productError);
    return { error: "No pudimos verificar el producto." };
  }
  if (!product) {
    return { error: "El producto ya no existe." };
  }

  const [comboUses, images] = await Promise.all([
    supabase
      .from("combo_items")
      .select("combo_id")
      .eq("component_id", id)
      .limit(1),
    supabase.from("product_images").select("url").eq("product_id", id),
  ]);

  for (const [label, error] of [
    ["comboUses", comboUses.error],
    ["images", images.error],
  ] as const) {
    if (error) logServerError(`deleteProductAction/${label}`, error);
  }

  if (comboUses.error || images.error) {
    return { error: "No pudimos verificar si el producto se puede borrar." };
  }

  if (comboUses.data?.length) {
    return {
      error:
        "No se puede borrar: es componente de un combo. Quitarlo del combo primero.",
    };
  }

  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (deleteError) {
    logServerError("deleteProductAction/delete", deleteError);

    if (deleteError.code === "23503") {
      const raw = `${deleteError.details ?? ""} ${deleteError.message ?? ""}`;
      const constraint = raw.match(/constraint ["']([^"']+)["']/)?.[1];

      return {
        error: constraint
          ? `No se puede borrar: queda la restricción ${constraint}. Aplicá la última migración.`
          : "No se puede borrar: queda una restricción antigua en la base. Aplicá la última migración.",
      };
    }

    return { error: "No pudimos borrar el producto. Intentá de nuevo." };
  }

  const imagePaths = (images.data ?? [])
    .map((image) => productImagePathFromUrl(image.url as string))
    .filter((path): path is string => Boolean(path));

  if (imagePaths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(PRODUCT_IMAGE_BUCKET)
      .remove(imagePaths);

    if (storageError) {
      logServerError("deleteProductAction/imagesCleanup", storageError);
    }
  }

  revalidateProductPaths();
  return null;
}
