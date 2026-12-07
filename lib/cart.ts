import type { CartLine, CartTotals } from "@/types/cart";

export const FREE_SHIPPING_THRESHOLD = 60;
export const SHIPPING_FLAT = 6;
export const GIFT_WRAP_PRICE = 3;
export const GIFT_NOTE_LIMIT = 160;
export const MAX_QTY = 10;

const PROMOS: Record<string, number> = {
  READIFY10: 0.1,
};

const round = (value: number) => Math.round(value * 100) / 100;

export function isValidPromo(code: string) {
  return code.trim().toUpperCase() in PROMOS;
}

function getPromoRate(code: string | null) {
  return code ? PROMOS[code.toUpperCase()] ?? 0 : 0;
}

export function calculateTotals(
  lines: CartLine[],
  promo: string | null,
  giftWrap: boolean
): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.book.price * line.qty, 0);
  const savings = lines.reduce(
    (sum, line) =>
      sum + ((line.book.oldPrice ?? line.book.price) - line.book.price) * line.qty,
    0
  );
  const discount = subtotal * getPromoRate(promo);
  const discounted = subtotal - discount;
  const giftWrapFee = giftWrap && lines.length > 0 ? GIFT_WRAP_PRICE : 0;
  const shipping =
    lines.length === 0 || discounted >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;

  return {
    subtotal: round(subtotal),
    savings: round(savings),
    discount: round(discount),
    giftWrapFee,
    shipping,
    total: round(discounted + giftWrapFee + shipping),
    remainingForFree: round(Math.max(0, FREE_SHIPPING_THRESHOLD - discounted)),
    progress: Math.min(1, discounted / FREE_SHIPPING_THRESHOLD),
  };
}