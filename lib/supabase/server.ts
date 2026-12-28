import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "@/lib/supabase/config";

/**
 * Request-scoped Supabase client for Server Components, Server Actions and
 * Route Handlers. Sessions are stored in HTTP-only cookies.
 *
 * In Server Components `cookieStore.set` throws; the proxy is responsible for
 * refreshing the session in that case.
 */
export async function createSupabaseServerClient() {
  const { url, anonKey } = supabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component: proxy.ts refreshes the session.
        }
      },
    },
  });
}
