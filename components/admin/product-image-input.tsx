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
  PRODUCT_IMAGE_MIME_TYPES,
  PRODUCT_IMAGE_MIN,
  PRODUCT_IMAGE_TARGET,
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

/**
 * Recorta la imagen al centro en relación 4:3 (1200x900) y la exporta a JPEG.
 */
async function normalizeProductImage(
  file: File,
): Promise<{ file: File; warning: string | null }> {
  const bitmap = await createImageBitmap(file);

  let warning: string | null = null;
  if (
    bitmap.width < PRODUCT_IMAGE_MIN.width ||
    bitmap.height < PRODUCT_IMAGE_MIN.height
  ) {
    warning = `Alguna foto es menor a ${PRODUCT_IMAGE_MIN.width}×${PRODUCT_IMAGE_MIN.height} px y podría verse menos nítida.`;
  }

  const targetRatio = PRODUCT_IMAGE_TARGET.width / PRODUCT_IMAGE_TARGET.height;
  const sourceRatio = bitmap.width / bitmap.height;

  let sx = 0;
  let sy = 0;
  let sWidth = bitmap.width;
  let sHeight = bitmap.height;

  if (sourceRatio > targetRatio) {
    sWidth = Math.round(bitmap.height * targetRatio);
    sx = Math.round((bitmap.width - sWidth) / 2);
  } else if (sourceRatio < targetRatio) {
    sHeight = Math.round(bitmap.width / targetRatio);
    sy = Math.round((bitmap.height - sHeight) / 2);
  }

  const canvas = document.createElement("canvas");
  canvas.width = PRODUCT_IMAGE_TARGET.width;
  canvas.height = PRODUCT_IMAGE_TARGET.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("No se pudo procesar la imagen en el navegador.");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    bitmap,
    sx,
    sy,
    sWidth,
    sHeight,
    0,
    0,
    PRODUCT_IMAGE_TARGET.width,
    PRODUCT_IMAGE_TARGET.height,
  );
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.88),
  );

  if (!blob) {
    throw new Error("Error al comprimir la imagen.");
  }

  const baseName = file.name.replace(/\.[^.]+$/, "") || "producto";
  const normalizedFile = new File([blob], `${baseName}-${makeLocalId()}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });

  return { file: normalizedFile, warning };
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

    const allowed = PRODUCT_IMAGE_MIME_TYPES as readonly string[];
    for (const rawFile of filesToProcess) {
      if (!allowed.includes(rawFile.type)) {
        setError("Formato no válido. Usá fotos en JPG, PNG o WebP.");
        return;
      }
      if (rawFile.size > PRODUCT_IMAGE_MAX_BYTES) {
        setError(
          `La imagen "${rawFile.name}" supera los 6 MB. Elegí un archivo más liviano.`,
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
        accept={PRODUCT_IMAGE_MIME_TYPES.join(",")}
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
            JPG, PNG o WebP hasta 6 MB · Se recortan automáticamente a 4:3 (
            {PRODUCT_IMAGE_TARGET.width}×{PRODUCT_IMAGE_TARGET.height} px)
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
          placeholder="Ej: Cookies recién horneadas con chips de chocolate"
          className="field-input"
        />
      </div>
    </div>
  );
}
