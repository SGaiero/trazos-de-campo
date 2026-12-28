"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/utils/errors";
import { zonedTimeToUtc } from "@/lib/utils/format";
import { slotGenerationSchema } from "@/lib/validation/schemas";

export type SlotActionState = { error?: string; success?: string } | null;

/** Retiro habilitado para cualquier día de la semana (lo elige la dueña). */
function dateRange(from: string, to: string) {
  const dates: string[] = [];
  const cursor = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);

  while (cursor <= end) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return dates;
}

export async function generateSlotsAction(
  _previous: SlotActionState,
  formData: FormData,
): Promise<SlotActionState> {
  await requireAdmin();

  if (!isSupabaseConfigured()) {
    return { error: "Supabase no está configurado." };
  }

  const parsed = slotGenerationSchema.safeParse({
    from: formData.get("from"),
    to: formData.get("to"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  const rows: {
    starts_at: string;
    ends_at: string;
    is_active: boolean;
  }[] = [];

  for (const day of dateRange(parsed.data.from, parsed.data.to)) {
    rows.push({
      // Un turno por día: la hora es sólo un marcador interno, la UI muestra
      // la fecha y el retiro va hasta el final del día.
      starts_at: zonedTimeToUtc(day, "00:00").toISOString(),
      ends_at: zonedTimeToUtc(day, "23:59").toISOString(),
      is_active: true,
    });
  }

  if (rows.length === 0) {
    return { error: "Seleccioná un rango de fechas válido." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("pickup_slots")
    .upsert(rows, { onConflict: "starts_at", ignoreDuplicates: true })
    .select("id");

  if (error) {
    logServerError("generateSlotsAction", error);
    return { error: "No pudimos generar los días de retiro." };
  }

  revalidatePath("/admin/availability");
  revalidatePath("/admin/calendar");
  revalidatePath("/checkout");
  revalidatePath("/");

  return {
    success: `Se generaron ${data?.length ?? 0} días de retiro nuevos.`,
  };
}

export async function toggleSlotAction(formData: FormData) {
  await requireAdmin();

  if (!isSupabaseConfigured()) return;

  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "false") === "true";
  if (!id) return;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("pickup_slots")
    .update({ is_active: active })
    .eq("id", id);

  if (error) logServerError("toggleSlotAction", error);

  revalidateSlotPaths();
}

function revalidateSlotPaths() {
  revalidatePath("/admin/availability");
  revalidatePath("/admin/calendar");
  revalidatePath("/checkout");
  revalidatePath("/");
}

function deleteSlotErrorMessage(message: string | undefined, code?: string) {
  const [errorCode, detail] = (message ?? "").split(":");

  if (errorCode === "SLOT_HAS_ORDERS") {
    const count = Number.parseInt(detail ?? "", 10);
    return count > 0
      ? `No se puede borrar: ${count} ${count === 1 ? "pedido está" : "pedidos están"} asociados a ese día. Desactivá el día en vez de borrarlo.`
      : "No se puede borrar: ese día tiene pedidos asociados. Desactivá el día en vez de borrarlo.";
  }

  if (errorCode === "SLOT_NOT_FOUND") return "El día ya no existe.";
  if (errorCode === "FORBIDDEN") return "No tenés permisos para realizar esta acción.";

  if (code === "23503") {
    return "No se puede borrar: ese día tiene pedidos asociados. Desactivá el día en vez de borrarlo.";
  }

  return "No pudimos borrar el día. Intentá de nuevo.";
}

/**
 * Borra un día de retiro sólo si no tiene pedidos asociados (incluso
 * cancelados). La RPC `delete_pickup_slot` hace la comprobación y el borrado en
 * una sola transacción; si la migración todavía no se aplicó, se usa el flujo
 * equivalente desde el cliente para que el botón siga funcionando.
 */
export async function deleteSlotAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase no está configurado." };
  }

  if (!id) return { ok: false, error: "Día inválido." };

  const supabase = await createSupabaseServerClient();
  const { error: rpcError } = await supabase.rpc("delete_pickup_slot", {
    p_slot_id: id,
  });

  if (!rpcError) {
    revalidateSlotPaths();
    return { ok: true };
  }

  const rpcMissing =
    rpcError.code === "PGRST202" ||
    (rpcError.code === "42883" &&
      (rpcError.message ?? "").includes("delete_pickup_slot"));

  if (!rpcMissing) {
    logServerError("deleteSlotAction/rpc", rpcError);
    return {
      ok: false,
      error: deleteSlotErrorMessage(rpcError.message, rpcError.code),
    };
  }

  // Fallback para despliegues sin la migración aplicada.
  const { count, error: countError } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("pickup_slot_id", id);

  if (countError) {
    logServerError("deleteSlotAction/count", countError);
    return { ok: false, error: "No pudimos verificar los pedidos de ese día." };
  }

  if (count && count > 0) {
    return {
      ok: false,
      error: deleteSlotErrorMessage(`SLOT_HAS_ORDERS:${count}`),
    };
  }

  const { error: deleteError } = await supabase
    .from("pickup_slots")
    .delete()
    .eq("id", id);

  if (deleteError) {
    logServerError("deleteSlotAction/delete", deleteError);
    return {
      ok: false,
      error: deleteSlotErrorMessage(deleteError.message, deleteError.code),
    };
  }

  revalidateSlotPaths();
  return { ok: true };
}
