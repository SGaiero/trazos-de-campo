import { connection } from "next/server";
import { siteConfig } from "@/lib/config";
import { mapSlot } from "@/lib/data/mappers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logServerError } from "@/lib/utils/errors";
import type { PickupSlot } from "@/lib/types/domain";

type SlotRow = {
  id: string;
  starts_at: string;
  ends_at: string;
  booked: number;
  is_active: boolean;
};

async function fetchSlots(options: {
  days: number;
  includeInactive: boolean;
}): Promise<PickupSlot[]> {
  const from = new Date();
  const to = new Date(from.getTime() + options.days * 24 * 60 * 60 * 1000);

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("pickup_slots_availability")
    .select("*")
    // Un turno dura todo el día: lo mostramos hasta que termina ese día.
    .gte("ends_at", from.toISOString())
    .lte("ends_at", to.toISOString())
    .order("starts_at", { ascending: true });

  if (!options.includeInactive) query = query.eq("is_active", true);

  const { data, error } = await query;

  if (error) {
    logServerError("fetchSlots", error);
    return [];
  }

  // El único límite es el stock: `create_order` lo valida al confirmar.
  // Acá no se descartan días por cantidad de reservas.
  return ((data ?? []) as SlotRow[]).map(mapSlot);
}

/** Slots a customer can reserve right now. */
export async function getAvailableSlots(
  days: number = siteConfig.slots.bookingWindowDays,
): Promise<PickupSlot[]> {
  if (!isSupabaseConfigured()) return [];

  await connection();

  try {
    return await fetchSlots({ days, includeInactive: false });
  } catch (error) {
    logServerError("getAvailableSlots", error);
    return [];
  }
}

/** Admin view: includes inactive slots and full slots. */
export async function getManagedSlots(
  days: number = siteConfig.slots.bookingWindowDays,
): Promise<PickupSlot[]> {
  if (!isSupabaseConfigured()) return [];

  await connection();

  try {
    return await fetchSlots({ days, includeInactive: true });
  } catch (error) {
    logServerError("getManagedSlots", error);
    return [];
  }
}
