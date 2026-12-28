import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminSession } from "@/lib/types/domain";

export type AdminLookup =
  | { status: "unconfigured" }
  | { status: "anonymous" }
  | { status: "forbidden"; email: string }
  | { status: "admin"; session: AdminSession };

/**
 * Server-side authorization for the admin panel.
 * Server Actions must call `requireAdmin()` again: actions are public POST
 * endpoints and cannot rely on the UI hiding a button.
 */
export async function getAdminLookup(): Promise<AdminLookup> {
  await connection();

  if (!isSupabaseConfigured()) return { status: "unconfigured" };

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { status: "anonymous" };

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    return { status: "forbidden", email: user.email ?? "" };
  }

  return {
    status: "admin",
    session: { userId: user.id, email: user.email ?? "" },
  };
}

export async function requireAdmin(): Promise<AdminSession> {
  const lookup = await getAdminLookup();

  if (lookup.status === "admin") return lookup.session;
  if (lookup.status === "unconfigured") redirect("/login?error=setup");
  if (lookup.status === "anonymous") redirect("/login");
  redirect("/login?error=forbidden");
}
