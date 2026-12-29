import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createProductImagePath,
  PRODUCT_IMAGE_BUCKET,
  PRODUCT_IMAGE_MAX_BYTES,
  PRODUCT_IMAGE_MAX_COUNT,
  PRODUCT_IMAGE_MIME_TYPES,
  productImagePublicUrl,
} from "@/lib/storage/product-images";
import { logServerError } from "@/lib/utils/errors";

const ALLOWED_MIME_SET = new Set<string>(PRODUCT_IMAGE_MIME_TYPES);

export type ProductImagesResult =
  | { ok: true; urls: string[] }
  | { ok: false; error: string };

/**
 * Reads the `imageOrder` manifest and uploads every new file from `imageFiles`
 * at exactly the position chosen by the admin. Existing URLs are kept as-is.
 */
export async function resolveProductImages(
  supabase: SupabaseClient,
  formData: FormData,
): Promise<ProductImagesResult> {
  const rawOrder = String(formData.get("imageOrder") ?? "");
  let orderTokens: string[] = [];

  if (rawOrder) {
    try {
      const parsed = JSON.parse(rawOrder);
      if (Array.isArray(parsed)) {
        orderTokens = parsed.map((item) => String(item));
      }
    } catch {
      return { ok: false, error: "El orden de las imágenes es inválido." };
    }
  } else {
    const legacyExisting = String(
      formData.get("existingImageUrl") ?? "",
    ).trim();
    if (legacyExisting) orderTokens = [legacyExisting];
  }

  const fileEntries = [
    ...formData.getAll("imageFiles"),
    ...formData.getAll("imageFile"),
  ].filter((entry): entry is File => entry instanceof File && entry.size > 0);

  // Si no vino manifiesto pero sí archivos, agregamos un marcador por archivo.
  if (orderTokens.length === 0 && fileEntries.length > 0) {
    orderTokens = fileEntries.map(() => "__NEW__");
  }

  if (orderTokens.length > PRODUCT_IMAGE_MAX_COUNT) {
    return {
      ok: false,
      error: `Podés subir hasta ${PRODUCT_IMAGE_MAX_COUNT} imágenes por producto.`,
    };
  }

  const resolveMimeType = (file: File) => {
    if (ALLOWED_MIME_SET.has(file.type)) return file.type;
    if (/\.jpe?g$/i.test(file.name)) return "image/jpeg";
    if (/\.png$/i.test(file.name)) return "image/png";
    if (/\.webp$/i.test(file.name)) return "image/webp";
    return null;
  };

  for (const file of fileEntries) {
    if (!resolveMimeType(file)) {
      return {
        ok: false,
        error: "Formato de imagen no válido. Usá JPG, PNG o WebP.",
      };
    }
    if (file.size > PRODUCT_IMAGE_MAX_BYTES) {
      return {
        ok: false,
        error: "Una de las imágenes supera el peso máximo permitido de 6 MB.",
      };
    }
  }

  const finalUrls: string[] = [];
  let fileCursor = 0;

  for (const token of orderTokens) {
    if (token === "__NEW__") {
      const file = fileEntries[fileCursor++];
      if (!file) continue;

      const contentType = resolveMimeType(file) ?? "image/jpeg";
      const filePath = createProductImagePath();
      const arrayBuffer = await file.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_IMAGE_BUCKET)
        .upload(filePath, arrayBuffer, {
          contentType,
          cacheControl: "31536000",
          upsert: false,
        });

      if (uploadError) {
        logServerError("saveProductAction/imageUpload", uploadError);
        const msg = uploadError.message?.toLowerCase() ?? "";
        const isPermission =
          msg.includes("row-level security") ||
          msg.includes("not authorized") ||
          msg.includes("permission");
        return {
          ok: false,
          error: isPermission
            ? "Tu usuario no tiene permisos para subir imágenes en Supabase Storage."
            : "No pudimos subir una de las imágenes. Intentá de nuevo.",
        };
      }

      finalUrls.push(productImagePublicUrl(filePath));
    } else if (token.startsWith("http://") || token.startsWith("https://")) {
      finalUrls.push(token);
    }
  }

  return { ok: true, urls: finalUrls };
}
