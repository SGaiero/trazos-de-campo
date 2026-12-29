"use client";

import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { buttonStyles } from "@/components/ui/button";
import {
  PRODUCT_IMAGE_MAX_BYTES,
  PRODUCT_IMAGE_MAX_COUNT,
  PRODUCT_IMAGE_MIN,
} from "@/lib/storage/product-images";

type ImageItem =
  | { id: string; kind: "existing"; url: string }
  | { id: string; kind: "new"; file: File; previewUrl: string };

type ProductImageInputProps = {
  defaultImages?: { url: string; alt?: string | null }[];
  defaultImageUrl?: string | null;
  defaultImageAlt?: string | null;
};

function makeLocalId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const RAW_IMAGE_MAX_BYTES = 20 * 1024 * 1024;
const VALID_IMAGE_EXT = /\.(jpe?g|png|webp|heic|heif|avif|gif|bmp)$/i;

function isSupportedImageFile(file: File) {
  if (file.type && file.type.startsWith("image/")) return true;
  if (!file.type && VALID_IMAGE_EXT.test(file.name)) return true;
  return VALID_IMAGE_EXT.test(file.name);
}

/**
 * Carga una imagen priorizando `<img>` (`HTMLImageElement`), que es mucho más
 * confiable en Safari/iOS y con fotos HDR/Display P3 (evita el bug donde
 * `createImageBitmap` dibuja un rectángulo negro en canvas sin tirar error).
 */
async function loadDrawableImage(
  file: File,
): Promise<{
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("img-load-failed"));
      el.src = objectUrl;
    });

    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      return {
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      };
    }
    URL.revokeObjectURL(objectUrl);
  } catch {
    URL.revokeObjectURL(objectUrl);
  }

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Sigue al error amigable abajo.
    }
  }

  throw new Error(
    `No se pudo abrir "${file.name}". Si es una foto .HEIC de iPhone, probá guardarla o compartirla como JPG.`,
  );
}

/**
 * Detecta el bug típico de Safari/iOS donde el canvas queda completamente negro
 * tras `drawImage` con ciertas fotos grandes o con perfil de color especial.
 */
function isCanvasAllBlack(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  try {
    const cols = 5;
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = Math.min(width - 1, Math.floor(((c + 0.5) / cols) * width));
        const y = Math.min(height - 1, Math.floor(((r + 0.5) / rows) * height));
        const [red, green, blue] = ctx.getImageData(x, y, 1, 1).data;
        if (red > 3 || green > 3 || blue > 3) {
          return false;
        }
      }
    }
    return true;
  } catch {
    return false;
  }
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
}

/**
 * Conserva la proporción original completa de la obra (sin recortarla).
 * Reduce el tamaño si supera los 1600 px en su lado más largo y comprime a JPEG
 * para que funcione bien incluso con fotos pesadas del celular.
 */
async function normalizeProductImage(
  file: File,
): Promise<{ file: File; warning: string | null }> {
  const loaded = await loadDrawableImage(file);

  try {
    let warning: string | null = null;
    if (
      loaded.width < PRODUCT_IMAGE_MIN.width ||
      loaded.height < PRODUCT_IMAGE_MIN.height
    ) {
      warning = `Alguna foto es menor a ${PRODUCT_IMAGE_MIN.width}×${PRODUCT_IMAGE_MIN.height} px y podría verse menos nítida.`;
    }

    const maxSide = 1600;
    const scale = Math.min(1, maxSide / Math.max(loaded.width, loaded.height));
    const outWidth = Math.max(1, Math.round(loaded.width * scale));
    const outHeight = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = outWidth;
    canvas.height = outHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("No se pudo procesar la imagen en el navegador.");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, outWidth, outHeight);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(loaded.source, 0, 0, outWidth, outHeight);

    if (isCanvasAllBlack(ctx, outWidth, outHeight)) {
      const canFallbackOriginal =
        ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
        file.size <= PRODUCT_IMAGE_MAX_BYTES;

      if (canFallbackOriginal) {
        return { file, warning };
      }

      throw new Error(
        `El navegador no pudo procesar "${file.name}" correctamente (quedó en negro). Probá sacarle una captura o convertirla a JPG.`,
      );
    }

    let blob = await canvasToJpegBlob(canvas, 0.86);
    if (blob && blob.size > 900 * 1024) {
      blob = (await canvasToJpegBlob(canvas, 0.74)) ?? blob;
    }

    if (!blob) {
      throw new Error("Error al comprimir la imagen.");
    }

    if (blob.size > PRODUCT_IMAGE_MAX_BYTES) {
      throw new Error(
        `La imagen "${file.name}" sigue siendo demasiado pesada después de comprimirla. Probá con otra foto más liviana.`,
      );
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "obra";
    const normalizedFile = new File([blob], `${baseName}-${makeLocalId()}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });

    return { file: normalizedFile, warning };
  } finally {
    loaded.cleanup();
  }
}

export function ProductImageInput({
  defaultImages,
  defaultImageUrl,
  defaultImageAlt,
}: ProductImageInputProps) {
  const pickerInputRef = useRef<HTMLInputElement>(null);
  const submitFilesInputRef = useRef<HTMLInputElement>(null);

  // IDs determinísticos en el render inicial (sin Date.now() ni Math.random())
  const [items, setItems] = useState<ImageItem[]>(() => {
    const urls =
      defaultImages && defaultImages.length > 0
        ? defaultImages.map((img) => img.url)
        : defaultImageUrl
          ? [defaultImageUrl]
          : [];

    return urls.map((url, index) => ({
      id: `existing-${index}-${url}`,
      kind: "existing",
      url,
    }));
  });

  const [imageAlt, setImageAlt] = useState<string>(
    defaultImages?.[0]?.alt ?? defaultImageAlt ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  // Sincroniza los archivos nuevos en el input real que envía el formulario
  useEffect(() => {
    if (!submitFilesInputRef.current) return;
    const dataTransfer = new DataTransfer();
    for (const item of items) {
      if (item.kind === "new") {
        dataTransfer.items.add(item.file);
      }
    }
    submitFilesInputRef.current.files = dataTransfer.files;
  }, [items]);

  // Orden exacto de la galería: indica dónde va cada URL existente o cada archivo nuevo ("__NEW__")
  const imageOrderManifest = JSON.stringify(
    items.map((item) => (item.kind === "existing" ? item.url : "__NEW__")),
  );

  async function handleSelectFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selectedFiles.length === 0) return;

    setError(null);
    setWarning(null);

    const remainingSlots = PRODUCT_IMAGE_MAX_COUNT - items.length;
    if (remainingSlots <= 0) {
      setError(`Ya alcanzaste el máximo de ${PRODUCT_IMAGE_MAX_COUNT} fotos.`);
      return;
    }

    const filesToProcess = selectedFiles.slice(0, remainingSlots);
    if (selectedFiles.length > remainingSlots) {
      setError(
        `Solo se agregaron ${remainingSlots} foto(s) (máximo ${PRODUCT_IMAGE_MAX_COUNT} por producto).`,
      );
    }

    for (const rawFile of filesToProcess) {
      if (!isSupportedImageFile(rawFile)) {
        setError(
          `El archivo "${rawFile.name}" no es una imagen válida. Probá con JPG, PNG, WebP o HEIC.`,
        );
        return;
      }
      if (rawFile.size > RAW_IMAGE_MAX_BYTES) {
        setError(
          `La imagen "${rawFile.name}" supera los 20 MB. Elegí un archivo más liviano.`,
        );
        return;
      }
    }

    try {
      setProcessing(true);
      const addedItems: ImageItem[] = [];
      let latestWarning: string | null = null;

      for (const rawFile of filesToProcess) {
        const { file: normalizedFile, warning: sizeWarning } =
          await normalizeProductImage(rawFile);
        if (sizeWarning) latestWarning = sizeWarning;

        addedItems.push({
          id: makeLocalId(),
          kind: "new",
          file: normalizedFile,
          previewUrl: URL.createObjectURL(normalizedFile),
        });
      }

      if (latestWarning) setWarning(latestWarning);
      setItems((prev) => [...prev, ...addedItems]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron procesar las imágenes.",
      );
    } finally {
      setProcessing(false);
    }
  }

  function removeItem(id: string) {
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.kind === "new") {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  }

  function moveItem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }

  return (
    <div className="space-y-4">
      {/* Manifiesto de orden y archivos nuevos enviados al Server Action */}
      <input type="hidden" name="imageOrder" value={imageOrderManifest} />
      <input
        ref={submitFilesInputRef}
        type="file"
        name="imageFiles"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />

      {/* Selector oculto disparado por el botón "Agregar fotos" */}
      <input
        ref={pickerInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleSelectFiles}
        className="sr-only"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="field-label mb-0">
            Fotos del producto ({items.length}/{PRODUCT_IMAGE_MAX_COUNT})
          </span>
          <p className="text-[11px] text-tertiary-500">
            Podés subir hasta {PRODUCT_IMAGE_MAX_COUNT} fotos. La primera será la
            portada y el resto se verá en carrusel.
          </p>
        </div>

        <button
          type="button"
          disabled={processing || items.length >= PRODUCT_IMAGE_MAX_COUNT}
          onClick={() => pickerInputRef.current?.click()}
          className={buttonStyles("outline", "sm")}
        >
          <Upload className="size-3.5" aria-hidden />
          {processing ? "Optimizando..." : "Agregar fotos"}
        </button>
      </div>

      {items.length === 0 ? (
        <button
          type="button"
          onClick={() => pickerInputRef.current?.click()}
          className="flex aspect-[16/7] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-secondary-50/70 p-6 text-center transition-colors hover:border-accent-400 hover:bg-secondary-100/60"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-secondary-200 text-primary-700">
            <ImagePlus className="size-5" aria-hidden />
          </span>
          <span className="text-sm font-medium text-primary-900">
            Tocá para subir fotos del producto
          </span>
          <span className="text-xs text-tertiary-500">
            JPG, PNG, WebP o HEIC hasta 20 MB · Se optimizan solas sin recortar
          </span>
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item, index) => {
            const src = item.kind === "existing" ? item.url : item.previewUrl;
            const isCover = index === 0;

            return (
              <div
                key={item.id}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-secondary-100 shadow-sm"
              >
                <Image
                  src={src}
                  alt={imageAlt || `Foto ${index + 1}`}
                  fill
                  unoptimized={src.startsWith("blob:")}
                  sizes="(min-width: 640px) 200px, 45vw"
                  className="object-cover"
                />

                <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/55 to-transparent p-2">
                  {isCover ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                      <Star className="size-2.5 fill-current" aria-hidden />
                      Portada
                    </span>
                  ) : (
                    <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white">
                      #{index + 1}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    title="Quitar foto"
                    className="flex size-6 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-danger-600"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </div>

                {items.length > 1 ? (
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent p-2">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveItem(index, -1)}
                      title="Mover a la izquierda"
                      className="flex size-6 items-center justify-center rounded-full bg-white/90 text-primary-900 shadow transition-opacity disabled:opacity-30"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={index === items.length - 1}
                      onClick={() => moveItem(index, 1)}
                      title="Mover a la derecha"
                      className="flex size-6 items-center justify-center rounded-full bg-white/90 text-primary-900 shadow transition-opacity disabled:opacity-30"
                    >
                      <ArrowRight className="size-3.5" aria-hidden />
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {warning ? (
        <p className="text-xs font-medium text-warning-700">{warning}</p>
      ) : null}

      {error ? (
        <p className="text-xs font-medium text-danger-600">{error}</p>
      ) : null}

      <div>
        <label htmlFor="imageAlt" className="field-label">
          Texto alternativo (opcional)
        </label>
        <input
          id="imageAlt"
          name="imageAlt"
          type="text"
          maxLength={140}
          value={imageAlt}
          onChange={(e) => setImageAlt(e.target.value)}
          placeholder="Ej: Ilustración original en lápices de colores sobre papel mate"
          className="field-input"
        />
      </div>
    </div>
  );
}
