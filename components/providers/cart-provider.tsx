"use client";

import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import { getBookBySlug } from "@/lib/books";
import { calculateTotals } from "@/lib/cart";
import { cartActions, cartStore } from "@/lib/cart-store";
import type { CartLine, CartTotals } from "@/types/cart";

type CartApi = {
  hydrated: boolean;
  lines: CartLine[];
  count: number;
  totals: CartTotals;
  promo: string | null;
  giftWrap: boolean;
  giftNote: string;
} & typeof cartActions;

const subscribeToNothing = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

export function CartProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useCart(): CartApi {
  const state = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    getClientHydrated,
    getServerHydrated
  );

  const lines = useMemo<CartLine[]>(
    () =>
      state.items.flatMap((item) => {
        const book = getBookBySlug(item.slug);
        return book ? [{ book, qty: item.qty }] : [];
      }),
    [state.items]
  );

  const count = useMemo(
    () => lines.reduce((sum, line) => sum + line.qty, 0),
    [lines]
  );

  const totals = useMemo(
    () => calculateTotals(lines, state.promo, state.giftWrap),
    [lines, state.promo, state.giftWrap]
  );

  return {
    hydrated,
    lines,
    count,
    totals,
    promo: state.promo,
    giftWrap: state.giftWrap,
    giftNote: state.giftNote,
    ...cartActions,
  };
}