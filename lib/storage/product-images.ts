import { supabaseEnv } from "@/lib/supabase/config";

/**
 * Reglas y helpers del bucket de fotos de productos.
 *
 * El catálogo guarda en `product_images` la URL pública devuelta por Storage.
 * Estas funciones permiten construirla y, al guardar el producto, reconocer qué
 * archivos borrar cuando el admin reemplaza una foto.
 */

export const PRODUCT_IMAGE_BUCKET = "product-images";

/** Límite del bucket (ver migración 007). La app comprime mucho más que esto. */
export const PRODUCT_IMAGE_MAX_BYTES = 6 * 1024 * 1024;

/** Cantidad máxima de fotos por producto (coincide con `productSchema`). */
export const PRODUCT_IMAGE_MAX_COUNT = 6;

/** Medidas recomendadas para la tarjeta 4:3 de la tienda. */
export const PRODUCT_IMAGE_TARGET = { width: 1200, height: 900 } as const;

/** Debajo de esto avisamos que la foto puede verse borrosa. */
export const PRODUCT_IMAGE_MIN = { width: 800, height: 600 } as const;

/** Tipos que el bucket acepta (la app siempre sube JPEG). */
export const PRODUCT_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const PUBLIC_MARKER = `/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/`;

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Ruta única dentro del bucket. La extensión siempre es .jpg. */
export function createProductImagePath() {
  return `products/${randomId()}.jpg`;
}

/** URL pública de un objeto del bucket. */
export function productImagePublicUrl(path: string) {
  const { url } = supabaseEnv();
  return `${url.replace(/\/$/, "")}${PUBLIC_MARKER}${path}`;
}

/**
 * Devuelve la ruta interna si la URL pertenece a nuestro bucket.
 * Las URLs de Unsplash u otros dominios devuelven `null` y nunca se borran.
 */
export function productImagePathFromUrl(url: string) {
  try {
    const parsed = new URL(url);
    const index = parsed.pathname.indexOf(PUBLIC_MARKER);

    if (index === -1) return null;

    const path = decodeURIComponent(
      parsed.pathname.slice(index + PUBLIC_MARKER.length),
    );

    return path || null;
  } catch {
    return null;
  }
}
