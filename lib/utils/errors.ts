const ORDER_ERROR_MESSAGES: Record<string, string> = {
  INVALID_NAME: "Revisá el nombre ingresado.",
  INVALID_EMAIL: "Revisá el email ingresado.",
  INVALID_PHONE: "Revisá el teléfono ingresado.",
  NOTES_TOO_LONG: "Las notas son demasiado largas.",
  SLOT_REQUIRED: "Elegí un día de retiro.",
  SLOT_NOT_FOUND: "El día elegido ya no existe. Elegí otro.",
  SLOT_UNAVAILABLE: "El día elegido ya no está disponible. Elegí otro.",
  SLOT_FULL: "Ese día se acaba de completar. Elegí otro.",
  EMPTY_CART: "Tu carrito está vacío.",
  TOO_MANY_ITEMS: "Hay demasiados productos distintos en el pedido.",
  CART_TOO_LARGE: "El pedido supera el máximo de unidades por reserva.",
  INVALID_CART_ITEM: "Hay un producto inválido en el carrito.",
  PRODUCT_NOT_FOUND: "Uno de los productos ya no existe. Actualizá el carrito.",
  PRODUCT_UNAVAILABLE: "Un producto ya no está disponible.",
  NOT_YET_AVAILABLE: "Un producto todavía no está disponible para esa fecha.",
  COMBO_EMPTY: "Un combo no tiene cookies configuradas.",
  COMPONENT_UNAVAILABLE: "Un componente del combo no está disponible.",
  COMPONENT_NOT_AVAILABLE: "Un componente del combo no está disponible para esa fecha.",
  INSUFFICIENT_STOCK: "Se agotó el stock de uno de los productos. Actualizá el carrito.",
  ORDER_CODE_COLLISION: "No pudimos generar el número de pedido. Intentá de nuevo.",
  FORBIDDEN: "No tenés permisos para realizar esta acción.",
  ORDER_NOT_FOUND: "El pedido no existe.",
  ORDER_ALREADY_CANCELLED: "El pedido ya está cancelado.",
  STOCK_ALREADY_RESTORED: "El stock de este pedido ya fue restaurado.",
  INVALID_STOCK: "El stock no puede ser negativo.",
  COMBO_STOCK_DERIVED: "El stock de un combo se calcula desde sus cookies.",
  PRODUCT_KIND_IMMUTABLE: "No se puede cambiar el tipo de producto.",
  COMBO_ITEM_PARENT_NOT_COMBO: "El combo seleccionado no es válido.",
  COMBO_ITEM_COMPONENT_NOT_COOKIE: "Los combos solo pueden incluir cookies individuales.",
};

function baseMessage(message: string) {
  const [code] = message.split(":");
  return { code, friendly: ORDER_ERROR_MESSAGES[code] };
}

/**
 * Turns a PostgREST/PostgreSQL error into something a customer or the baker
 * can act on. RPCs raise `CODE:detail` messages where detail is the product.
 */
export function orderErrorMessage(message: string | undefined): string {
  if (!message) return "No pudimos procesar la reserva. Intentá de nuevo.";

  const { code, friendly } = baseMessage(message);
  const detail = message.split(":")[1]?.trim();

  if (friendly) {
    return detail ? `${friendly} (${detail})` : friendly;
  }

  if (message.includes("duplicate key") && message.includes("products_slug_key")) {
    return "Ya existe un producto con ese identificador (slug).";
  }

  if (message.includes("duplicate key") && message.includes("pickup_slots_starts_at_key")) {
    return "Ya existe un día de retiro con esa fecha.";
  }

  if (code === "23505") return "Ese registro ya existe.";

  return "Ocurrió un error inesperado. Intentá de nuevo.";
}

export function logServerError(context: string, error: unknown) {
  console.error(`[pi-cookies] ${context}`, error);
}
