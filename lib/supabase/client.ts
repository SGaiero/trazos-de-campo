import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "@/lib/supabase/config";

/**
 * Browser Supabase client.
 *
 * Used only for Storage uploads from the admin panel. The session lives in
 * cookies managed by `@supabase/ssr`; RLS on `storage.objects` guarantees that
 * only administrators can write to the product bucket.
 *
 * Reusing a single instance avoids creating one GoTrue client per render.
 */
let browserClient: ReturnType<typeof createBrowserClient> | undefined;

export function createSupabaseBrowserClient() {
  if (!browserClient) {
    const { url, anonKey } = supabaseEnv();
    browserClient = createBrowserClient(url, anonKey);
  }

  return browserClient;
}
