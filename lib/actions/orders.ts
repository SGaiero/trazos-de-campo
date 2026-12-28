"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { orderErrorMessage, logServerError } from "@/lib/utils/errors";
import { orderIdSchema, orderStatusSchema } from "@/lib/validation/schemas";
import type { OrderStatus } from "@/lib/types/domain";

export type OrderActionState = { ok: boolean; error?: string };

function revalidateOrderPaths() {
  revalidatePath("/admin/orders");
  revalidatePath("/admin/calendar");
  revalidatePath("/admin/finance");
  revalidatePath("/admin/products");
  revalidatePath("/admin/availability");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/mis-pedidos");
}

export async function changeOrderStatusAction(
  orderId: string,
  status: OrderStatus,
): Promise<OrderActionState> {
  await requireAdmin();

  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase no está configurado." };
  }

  const parsedStatus = orderStatusSchema.safeParse(status);
  if (!parsedStatus.success) {
    return { ok: false, error: "Estado inválido." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("update_order_status", {
      p_order_id: orderId,
      p_status: parsedStatus.data,
    });

    if (error) return { ok: false, error: orderErrorMessage(error.message) };

    revalidateOrderPaths();
    return { ok: true };
  } catch (error) {
    logServerError("changeOrderStatusAction", error);
    return { ok: false, error: "No pudimos actualizar el pedido." };
  }
}

export async function setOrderPaidAction(
  orderId: string,
  paid: boolean,
): Promise<OrderActionState> {
  await requireAdmin();

  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase no está configurado." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("orders")
    .update({ is_paid: paid, paid_at: paid ? new Date().toISOString() : null })
    .eq("id", orderId);

  if (error) {
    logServerError("setOrderPaidAction", error);
    return { ok: false, error: "No pudimos actualizar el pago." };
  }

  revalidateOrderPaths();
  return { ok: true };
}

function deleteOrderErrorMessage(message: string | undefined, code?: string) {
  if (code === "23503") {
    return "No se puede borrar: otro registro depende del pedido.";
  }

  const friendly = orderErrorMessage(message);
  return friendly === "Ocurrió un error inesperado. Intentá de nuevo."
    ? "No pudimos borrar el pedido. Intentá de nuevo."
    : friendly;
}

/**
 * Borra un pedido y descuenta su importe de economía: las vistas financieras
 * leen directamente de `orders`, así que al eliminar la fila deja de contar.
 *
 * La RPC `delete_order` hace todo en una transacción (restaura stock, limpia
 * movimientos y borra). Si la migración todavía no se aplicó, se usa el flujo
 * equivalente desde el cliente para que el botón siga funcionando.
 */
export async function deleteOrderAction(
  orderId: string,
): Promise<OrderActionState> {
  await requireAdmin();

  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase no está configurado." };
  }

  const parsedId = orderIdSchema.safeParse(orderId);
  if (!parsedId.success) {
    return { ok: false, error: "Pedido inválido." };
  }
  const id = parsedId.data;
  const supabase = await createSupabaseServerClient();

  const { error: rpcError } = await supabase.rpc("delete_order", {
    p_order_id: id,
  });

  if (!rpcError) {
    revalidateOrderPaths();
    return { ok: true };
  }

  const rpcMissing =
    rpcError.code === "PGRST202" ||
    (rpcError.message ?? "").includes("delete_order");

  if (!rpcMissing) {
    logServerError("deleteOrderAction/rpc", rpcError);
    return {
      ok: false,
      error: deleteOrderErrorMessage(rpcError.message, rpcError.code),
    };
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, status, stock_restored")
    .eq("id", id)
    .maybeSingle();

  if (orderError) {
    logServerError("deleteOrderAction/order", orderError);
    return {
      ok: false,
      error: "No pudimos verificar el pedido. Intentá de nuevo.",
    };
  }

  if (!order) return { ok: false, error: "El pedido no existe." };

  if (order.status !== "cancelled" && !order.stock_restored) {
    const { error: cancelError } = await supabase.rpc("update_order_status", {
      p_order_id: id,
      p_status: "cancelled",
    });

    if (cancelError) {
      logServerError("deleteOrderAction/restore", cancelError);
      return { ok: false, error: orderErrorMessage(cancelError.message) };
    }
  }

  const { error: deleteError } = await supabase
    .from("orders")
    .delete()
    .eq("id", id);

  if (deleteError) {
    logServerError("deleteOrderAction/delete", deleteError);
    return {
      ok: false,
      error: deleteOrderErrorMessage(deleteError.message, deleteError.code),
    };
  }

  revalidateOrderPaths();
  return { ok: true };
}
