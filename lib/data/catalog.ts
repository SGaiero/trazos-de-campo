import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/utils/errors";
import { mapCatalogItem, type CatalogRow } from "@/lib/data/mappers";
import type { CatalogItem } from "@/lib/types/domain";

/**
 * Storefront catalog. Read through the `catalog_items` view, which derives
 * combo stock from component cookies and never exposes cost.
 *
 * Deliberately uncached: stock must be fresh on every request. Pages using it
 * wrap the call in <Suspense>, so the shell stays static and the catalog
 * streams at request time.
 */
export async function getCatalog(): Promise<CatalogItem[]> {
  if (!isSupabaseConfigured()) return [];

  await connection();

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("catalog_items")
      .select("*")
      .order("kind", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      logServerError("getCatalog", error);
      return [];
    }

    return ((data ?? []) as CatalogRow[]).map(mapCatalogItem);
  } catch (error) {
    logServerError("getCatalog", error);
    return [];
  }
}
