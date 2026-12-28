import { connection } from "next/server";
import type { ProductRow } from "@/lib/data/mappers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/utils/errors";
import { businessDateKey } from "@/lib/utils/format";
import type {
  AdminProduct,
  CatalogComponent,
  CookieOption,
  DeleteBlocker,
} from "@/lib/types/domain";

type CostRow = { product_id: string; cost_cents: number };
type ImageRow = {
  product_id: string;
  url: string;
  alt: string;
  position: number;
};
type ComboRow = {
  combo_id: string;
  component_id: string;
  quantity: number;
};

export type ProductEditorData = {
  product: AdminProduct | null;
  cookieOptions: CookieOption[];
};

/**
 * Admin product list. Costs come from the private `product_costs` table; RLS
 * returns rows only for authenticated admins.
 */
export async function getAdminProducts(): Promise<AdminProduct[]> {
  if (!isSupabaseConfigured()) return [];

  await connection();

  try {
    const supabase = await createSupabaseServerClient();

    const [productsResult, costsResult, imagesResult, combosResult, comboUsesResult] =
      await Promise.all([
        supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("product_costs").select("product_id, cost_cents"),
        supabase
          .from("product_images")
          .select("*")
          .order("position", { ascending: true }),
        supabase.from("combo_items").select("combo_id, component_id, quantity"),
        supabase.from("combo_items").select("component_id"),
      ]);

    if (productsResult.error) {
      logServerError("getAdminProducts/products", productsResult.error);
      return [];
    }

    for (const [label, result] of [
      ["costs", costsResult],
      ["images", imagesResult],
      ["combos", combosResult],
      ["comboUses", comboUsesResult],
    ] as const) {
      if (result.error) logServerError(`getAdminProducts/${label}`, result.error);
    }

    const products = (productsResult.data ?? []) as ProductRow[];
    const costs = (costsResult.data ?? []) as CostRow[];
    const images = (imagesResult.data ?? []) as ImageRow[];
    const combos = (combosResult.data ?? []) as ComboRow[];

    const costByProduct = new Map(costs.map((row) => [row.product_id, row.cost_cents]));
    const productById = new Map(products.map((product) => [product.id, product]));

    const imagesByProduct = new Map<string, { url: string; alt: string }[]>();
    for (const image of images) {
      const list = imagesByProduct.get(image.product_id) ?? [];
      list.push({ url: image.url, alt: image.alt });
      imagesByProduct.set(image.product_id, list);
    }

    const componentsByCombo = new Map<string, CatalogComponent[]>();
    for (const link of combos) {
      const component = productById.get(link.component_id);
      if (!component) continue;
      const list = componentsByCombo.get(link.combo_id) ?? [];
      list.push({
        id: component.id,
        name: component.name,
        slug: component.slug,
        quantity: link.quantity,
      });
      componentsByCombo.set(link.combo_id, list);
    }

    const comboComponentIds = new Set(
      (comboUsesResult.data ?? []).map((row) => row.component_id as string),
    );

    function deleteBlockersFor(productId: string): DeleteBlocker[] {
      return comboComponentIds.has(productId) ? ["combo"] : [];
    }

    const today = businessDateKey(new Date());

    function availableStock(product: ProductRow) {
      if (product.kind === "cookie") return product.stock ?? 0;

      const components = componentsByCombo.get(product.id) ?? [];
      if (components.length === 0) return 0;

      return Math.min(
        ...components.map((component) => {
          const cookie = productById.get(component.id);
          if (!cookie || !cookie.is_active || cookie.available_from > today) {
            return 0;
          }

          const stock = cookie.stock ?? 0;
          return Math.floor(stock / component.quantity);
        }),
      );
    }

    return products.map((product) => ({
      id: product.id,
      kind: product.kind,
      slug: product.slug,
      name: product.name,
      description: product.description,
      priceCents: product.price_cents,
      costCents: costByProduct.get(product.id) ?? 0,
      stock: product.stock,
      availableStock: availableStock(product),
      availableFrom: product.available_from,
      isActive: product.is_active,
      allergens: product.allergens ?? [],
      artworkType: product.artwork_type ?? null,
      technique: product.technique ?? "",
      dimensions: product.dimensions ?? "",
      framed: Boolean(product.framed),
      images: imagesByProduct.get(product.id) ?? [],
      components: componentsByCombo.get(product.id) ?? [],
      deleteBlockers: deleteBlockersFor(product.id),
    }));
  } catch (error) {
    logServerError("getAdminProducts", error);
    return [];
  }
}

/**
 * Everything the product editor needs, loaded in a single pass.
 *
 * `cookieOptions` only includes active cookies, plus any archived cookie that
 * already belongs to the combo being edited. Without that exception, saving an
 * unrelated field would silently drop archived components from the recipe.
 */
export async function getProductEditorData(
  id?: string,
): Promise<ProductEditorData> {
  const products = await getAdminProducts();
  const product = id ? products.find((entry) => entry.id === id) ?? null : null;

  const componentIds = new Set(product?.components.map((entry) => entry.id) ?? []);

  const cookieOptions = products
    .filter(
      (entry) =>
        entry.kind === "cookie" &&
        (entry.isActive || componentIds.has(entry.id)),
    )
    .map((entry) => ({
      id: entry.id,
      name: entry.name,
      priceCents: entry.priceCents,
      costCents: entry.costCents,
      isActive: entry.isActive,
    }));

  return { product, cookieOptions };
}
