"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/utils/errors";
import { orderLookupSchema } from "@/lib/validation/schemas";
import type { OrderStatus } from "@/lib/types/domain";

export type LookupOrder = {
  code: string;
  status: OrderStatus;
  pickupAt: string;
  totalCents: number;
  createdAt: string;
  itemCount: number;
};

export type OrderLookupState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; orders: LookupOrder[] };

const GENERIC_ERROR =
  "No pudimos buscar tus pedidos. Intentá de nuevo en unos minutos.";

/**
 * Guest order lookup. The customer proves ownership with the same email and
 * phone used at checkout; no account or email delivery involved.
 *
 * The RPC is rate limited per hashed IP, and the response never reveals
 * whether an email exists: an empty list is a normal result.
 */
export async function lookupOrdersAction(
  _previous: OrderLookupState,
  formData: FormData,
): Promise<OrderLookupState> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "La tienda todavía no está conectada a Supabase. Configurá las variables de entorno.",
    };
  }

  const parsed = orderLookupSchema.safeParse({
    email: formData.get("email"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Revisá los datos ingresados.",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("find_orders_by_contact", {
      p_email: parsed.data.email,
      p_phone: parsed.data.phone,
      p_ip_hash: await hashClientIp(),
    });

    if (error) {
      if (error.message.includes("TOO_MANY_ATTEMPTS")) {
        return {
          status: "error",
          message:
            "Hiciste demasiadas búsquedas seguidas. Esperá unos minutos y probá de nuevo.",
        };
      }

      logServerError("lookupOrdersAction", error);
      return { status: "error", message: GENERIC_ERROR };
    }

    return {
      status: "success",
      orders: Array.isArray(data) ? (data as LookupOrder[]) : [],
    };
  } catch (error) {
    logServerError("lookupOrdersAction", error);
    return { status: "error", message: GENERIC_ERROR };
  }
}

/**
 * Hashes the client IP before it reaches the database. The raw address is never
 * stored; the salt is optional and only makes the hash harder to reverse.
 */
async function hashClientIp(): Promise<string | null> {
  try {
    const list = await headers();
    const forwarded = list.get("x-forwarded-for");
    const ip =
      forwarded?.split(",")[0]?.trim() ||
      list.get("x-real-ip") ||
      list.get("cf-connecting-ip");

    if (!ip) return null;

    const salt = process.env.ORDER_LOOKUP_SALT ?? "cookies-pipit-order-lookup";
    return createHash("sha256").update(`${ip}:${salt}`).digest("hex");
  } catch {
    // No request context (e.g. tests): skip rate limiting instead of failing.
    return null;
  }
}
