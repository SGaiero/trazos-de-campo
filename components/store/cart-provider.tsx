"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { ProductKind } from "@/lib/types/domain";

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  kind: ProductKind;
  priceCents: number;
  imageUrl: string | null;
  quantity: number;
  availableStock: number;
};

type CartSnapshot = {
  items: CartItem[];
  hydrated: boolean;
};

type CartStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => CartSnapshot;
  getServerSnapshot: () => CartSnapshot;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
};

type CartContextValue = CartSnapshot & {
  count: number;
  subtotalCents: number;
  isOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "cookies-pipit-cart-v1";

const SERVER_SNAPSHOT: CartSnapshot = { items: [], hydrated: false };

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.priceCents === "number" &&
    typeof item.quantity === "number" &&
    item.quantity > 0 &&
    typeof item.availableStock === "number"
  );
}

function readStoredCart(): CartItem[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    // Corrupted storage: start with an empty cart.
    return [];
  }
}

/**
 * Small external store: localStorage is an external system, so we read it in
 * `subscribe` and persist on every mutation instead of calling setState from an
 * effect. `useSyncExternalStore` keeps SSR/hydration consistent.
 */
function createCartStore(): CartStore {
  let snapshot: CartSnapshot = SERVER_SNAPSHOT;
  let loaded = false;
  const listeners = new Set<() => void>();

  function commit(items: CartItem[]) {
    snapshot = { items, hydrated: true };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage may be unavailable (private mode / quota): keep in memory.
    }
    for (const listener of listeners) listener();
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (!loaded) {
        loaded = true;
        snapshot = { items: readStoredCart(), hydrated: true };
      }
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => SERVER_SNAPSHOT,
    addItem(item, quantity = 1) {
      if (item.availableStock <= 0) return;

      const existing = snapshot.items.find((entry) => entry.id === item.id);
      if (existing) {
        const nextQuantity = Math.min(
          existing.quantity + quantity,
          item.availableStock,
        );
        commit(
          snapshot.items.map((entry) =>
            entry.id === item.id
              ? { ...entry, quantity: nextQuantity, availableStock: item.availableStock }
              : entry,
          ),
        );
        return;
      }

      commit([
        ...snapshot.items,
        { ...item, quantity: Math.min(quantity, item.availableStock) },
      ]);
    },
    setQuantity(id, quantity) {
      commit(
        snapshot.items.flatMap((entry) => {
          if (entry.id !== id) return [entry];
          const next = Math.min(Math.max(quantity, 0), entry.availableStock);
          return next === 0 ? [] : [{ ...entry, quantity: next }];
        }),
      );
    },
    removeItem(id) {
      commit(snapshot.items.filter((entry) => entry.id !== id));
    },
    clear() {
      commit([]);
    },
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(createCartStore);
  const [isOpen, setIsOpen] = useState(false);
  const { items, hydrated } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      // Add silently: the cart badge updates, but the drawer only opens when
      // the customer taps the cart button.
      store.addItem(item, quantity);
    },
    [store],
  );

  const setQuantity = useCallback(
    (id: string, quantity: number) => store.setQuantity(id, quantity),
    [store],
  );

  const removeItem = useCallback(
    (id: string) => store.removeItem(id),
    [store],
  );

  const clear = useCallback(() => store.clear(), [store]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((total, item) => total + item.quantity, 0);
    const subtotalCents = items.reduce(
      (total, item) => total + item.priceCents * item.quantity,
      0,
    );

    return {
      items,
      count,
      subtotalCents,
      hydrated,
      isOpen,
      addItem,
      setQuantity,
      removeItem,
      clear,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    };
  }, [items, hydrated, isOpen, addItem, setQuantity, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return context;
}
