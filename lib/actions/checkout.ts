"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError, orderErrorMessage } from "@/lib/utils/errors";
import { normalizeArgentinePhone } from "@/lib/utils/phone";
import { checkoutSchema } from "@/lib/validation/schemas";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type DuplicateReservation = { code: string; pickupAt: string };

export type CheckoutState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "duplicate"; order: DuplicateReservation }
  | {
      status: "success";
      order: { code: string; totalCents: number; pickupAt: string };
    };

type ServerSupabase = Awaited<ReturnType<typeof createSupabaseServerClient>>;

/**
 * Single source for the duplicate check: used by the debounced preview and,
 * critically, by the submit action itself so a fast click cannot create an
 * order before the warning had a chance to appear.
 */
async function findActiveReservation(
  supabase: ServerSupabase,
  email: string,
  phone: string,
  slotId: string,
): Promise<DuplicateReservation | null> {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  const normalizedPhone = normalizeArgentinePhone(String(phone ?? ""));
  const normalizedSlotId = String(slotId ?? "");

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    !normalizedPhone ||
    !UUID_PATTERN.test(normalizedSlotId)
  ) {
    return null;
  }

  try {
    const { data, error } = await supabase.rpc("has_active_reservation", {
      p_email: normalizedEmail,
      p_phone: normalizedPhone,
      p_slot_id: normalizedSlotId,
    });

    if (error) {
      // Optional advisory check: stay quiet if the migration is not applied.
      if (!error.message.includes("has_active_reservation")) {
        logServerError("findActiveReservation", error);
      }
      return null;
    }

    const row = data as Record<string, unknown> | null;
    if (!row || typeof row.code !== "string" || typeof row.pickupAt !== "string") {
      return null;
    }

    return { code: row.code, pickupAt: row.pickupAt };
  } catch (error) {
    logServerError("findActiveReservation", error);
    return null;
  }
}

/**
 * Public checkout. The browser sends product IDs + quantities only.
 * `create_order` re-reads prices, locks stock and rolls back on any conflict.
 */
export async function placeOrderAction(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "La tienda todavía no está conectada a Supabase. Configurá las variables de entorno.",
    };
  }

  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { status: "error", message: "Tu carrito es inválido. Actualizá la página." };
  }

  const parsed = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail"),
    customerPhone: formData.get("customerPhone"),
    phoneConfirmed: formData.get("phoneConfirmed") === "on",
    notes: formData.get("notes") ?? "",
    slotId: formData.get("slotId"),
    items,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Revisá los datos del formulario.",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();

    // The customer must see (and dismiss) the warning before a duplicate is
    // created. `duplicateAcknowledged` is only sent after they click continuar.
    if (formData.get("duplicateAcknowledged") !== "yes") {
      const duplicate = await findActiveReservation(
        supabase,
        parsed.data.customerEmail,
        parsed.data.customerPhone,
        parsed.data.slotId,
      );
      if (duplicate) {
        return { status: "duplicate", order: duplicate };
      }
    }

    const { data, error } = await supabase.rpc("create_order", {
      p_customer_name: parsed.data.customerName,
      p_customer_email: parsed.data.customerEmail,
      p_customer_phone: parsed.data.customerPhone,
      p_notes: parsed.data.notes || null,
      p_slot_id: parsed.data.slotId,
      p_items: parsed.data.items,
    });

    if (error) {
      return { status: "error", message: orderErrorMessage(error.message) };
    }

    const result = data as {
      code: string;
      totalCents: number;
      pickupAt: string;
    };

    revalidatePath("/");

    return {
      status: "success",
      order: {
        code: result.code,
        totalCents: result.totalCents,
        pickupAt: result.pickupAt,
      },
    };
  } catch (error) {
    logServerError("placeOrderAction", error);
    return {
      status: "error",
      message: "No pudimos confirmar la reserva. Intentá de nuevo.",
    };
  }
}

/**
 * Aviso no bloqueante: ¿ya hay un pedido activo con este email/celular para el
 * mismo día de retiro? Devuelve el pedido encontrado para mostrarlo en el cartel.
 * Si la RPC todavía no está aplicada, no mostramos nada y el checkout sigue.
 */
export async function checkDuplicateReservationAction(input: {
  email: string;
  phone: string;
  slotId: string;
}): Promise<{ match: DuplicateReservation | null }> {
  if (!isSupabaseConfigured()) return { match: null };

  try {
    const supabase = await createSupabaseServerClient();
    const match = await findActiveReservation(
      supabase,
      input.email,
      input.phone,
      input.slotId,
    );
    return { match };
  } catch (error) {
    logServerError("checkDuplicateReservationAction", error);
    return { match: null };
  }
}
