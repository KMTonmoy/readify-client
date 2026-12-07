import { GIFT_NOTE_LIMIT, MAX_QTY, isValidPromo } from "@/lib/cart";
import type { CartItemState, CartState } from "@/types/cart";

const STORAGE_KEY = "readify-cart";

export const emptyState: CartState = {
  items: [],
  promo: null,
  giftWrap: false,
  giftNote: "",
};

const clampQty = (qty: number) =>
  Math.min(MAX_QTY, Math.max(1, Math.floor(qty) || 1));

function isItem(value: unknown): value is CartItemState {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.slug === "string" && typeof item.qty === "number";
}

function readStored(): CartState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const data = JSON.parse(raw) as Partial<CartState>;

    return {
      items: Array.isArray(data.items)
        ? data.items
            .filter(isItem)
            .map((item) => ({ slug: item.slug, qty: clampQty(item.qty) }))
        : [],
      promo:
        typeof data.promo === "string" && isValidPromo(data.promo)
          ? data.promo.toUpperCase()
          : null,
      giftWrap: data.giftWrap === true,
      giftNote:
        typeof data.giftNote === "string"
          ? data.giftNote.slice(0, GIFT_NOTE_LIMIT)
          : "",
    };
  } catch {
    return emptyState;
  }
}

let current: CartState = emptyState;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  current = readStored();
}

function commit(next: CartState) {
  current = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  emit();
}

function update(updater: (prev: CartState) => CartState) {
  load();
  commit(updater(current));
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  current = readStored();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return current;
}

function getServerSnapshot() {
  return emptyState;
}

export const cartStore = { subscribe, getSnapshot, getServerSnapshot };

export const cartActions = {
  addItem(slug: string, qty = 1) {
    update((prev) => {
      const existing = prev.items.find((item) => item.slug === slug);
      const items = existing
        ? prev.items.map((item) =>
            item.slug === slug
              ? { ...item, qty: clampQty(item.qty + qty) }
              : item
          )
        : [...prev.items, { slug, qty: clampQty(qty) }];
      return { ...prev, items };
    });
  },

  setQty(slug: string, qty: number) {
    update((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.slug === slug ? { ...item, qty: clampQty(qty) } : item
      ),
    }));
  },

  removeItem(slug: string) {
    update((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.slug !== slug),
    }));
  },

  clear() {
    update(() => emptyState);
  },

  applyPromo(code: string) {
    const normalized = code.trim().toUpperCase();
    if (!isValidPromo(normalized)) return false;
    update((prev) => ({ ...prev, promo: normalized }));
    return true;
  },

  removePromo() {
    update((prev) => ({ ...prev, promo: null }));
  },

  setGiftWrap(value: boolean) {
    update((prev) => ({ ...prev, giftWrap: value }));
  },

  setGiftNote(value: string) {
    update((prev) => ({ ...prev, giftNote: value.slice(0, GIFT_NOTE_LIMIT) }));
  },
};