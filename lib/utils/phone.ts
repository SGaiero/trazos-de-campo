/**
 * Utilidades de celular para el checkout y el panel.
 *
 * El negocio opera en Argentina, así que los números se guardan en E.164
 * (+54...) y se comparan por los últimos 8 dígitos (como hace el lookup).
 */

/**
 * Convierte un celular argentino en E.164, o devuelve `null` si no es válido.
 *
 * Acepta, entre otros: `11 5555 0100`, `+54 9 11 5555 0100`,
 * `5491155550100`, `011 15 5555-0100` y `2942 555501`.
 */
export function normalizeArgentinePhone(value: string): string | null {
  let national = value.replace(/\D/g, "");
  if (!national) return null;

  if (national.startsWith("0054")) {
    national = national.slice(4);
  } else if (national.startsWith("54") && national.length >= 12) {
    national = national.slice(2);
  }

  // Prefijo troncal 0 y el 9 que usan los celulares (tanto "9 11..." como "11 15...").
  if (national.startsWith("0")) national = national.slice(1);
  if (national.startsWith("9") && national.length === 11) {
    national = national.slice(1);
  }
  const withInternal15 = national.match(/^(\d{2})15(\d{8})$/);
  if (withInternal15) {
    national = `${withInternal15[1]}${withInternal15[2]}`;
  }

  if (!/^\d{10,12}$/.test(national)) return null;
  return `+54${national}`;
}

/** Link de WhatsApp para contactar al cliente desde el panel. */
export function whatsappUrl(phone: string, message?: string): string | null {
  const normalized = normalizeArgentinePhone(phone);
  if (!normalized) return null;

  const base = `https://wa.me/${normalized.slice(1)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
