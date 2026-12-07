import type { Book } from "@/types/book";

export type CartItemState = {
  slug: string;
  qty: number;
};

export type CartState = {
  items: CartItemState[];
  promo: string | null;
  giftWrap: boolean;
  giftNote: string;
};

export type CartLine = {
  book: Book;
  qty: number;
};

export type CartTotals = {
  subtotal: number;
  savings: number;
  discount: number;
  giftWrapFee: number;
  shipping: number;
  total: number;
  remainingForFree: number;
  progress: number;
};