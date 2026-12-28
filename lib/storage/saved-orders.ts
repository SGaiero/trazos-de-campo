/**
 * Orders saved on this device, used as a shortcut in "Mis pedidos".
 *
 * The real source of truth is Supabase: this list only remembers order codes in
 * `localStorage` so returning customers see them without typing anything. The
 * snapshot functions are shaped for `useSyncExternalStore`, which requires the
 * same array reference until the data actually changes.
 */

export type SavedOrder = {
  code: string;
  savedAt: string;
};

const STORAGE_KEY = "cookies-pipit-orders-v1";
const CHANGE_EVENT = "cookies-pipit-orders-change";
const MAX_SAVED = 20;

const EMPTY: SavedOrder[] = [];

let cached: SavedOrder[] | null = null;

function isSavedOrder(value: unknown): value is SavedOrder {
  if (!value || typeof value !== "object") return false;
  const order = value as Partial<SavedOrder>;
  return typeof order.code === "string" && order.code.trim().length >= 8;
}

function readStorage(): SavedOrder[] {
  if (typeof window === "undefined") return EMPTY;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;

    return parsed.filter(isSavedOrder).slice(0, MAX_SAVED);
  } catch {
    // Corrupted storage: behave as if nothing was saved.
    return EMPTY;
  }
}

/** Stable snapshot for `useSyncExternalStore`. */
export function getSavedOrders(): SavedOrder[] {
  if (typeof window === "undefined") return EMPTY;
  if (cached === null) cached = readStorage();
  return cached;
}

export function getSavedOrdersServerSnapshot(): SavedOrder[] {
  return EMPTY;
}

export function subscribeSavedOrders(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const handler = () => {
    // Invalidate the cache so the next snapshot re-reads localStorage.
    cached = null;
    onChange();
  };

  window.addEventListener(CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener(CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function commit(orders: SavedOrder[]) {
  if (typeof window === "undefined") return;

  cached = orders;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Storage may be unavailable (private mode / quota): keep the in-memory list.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function saveOrderCode(code: string) {
  const normalized = code.trim().toUpperCase();
  if (normalized.length < 8) return;

  commit(
    [
      { code: normalized, savedAt: new Date().toISOString() },
      ...getSavedOrders().filter((order) => order.code !== normalized),
    ].slice(0, MAX_SAVED),
  );
}

export function removeSavedOrder(code: string) {
  const normalized = code.trim().toUpperCase();
  commit(getSavedOrders().filter((order) => order.code !== normalized));
}
