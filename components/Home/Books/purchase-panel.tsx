"use client";

import { useEffect, useState } from "react";
import {
  FiCheck,
  FiHeart,
  FiMinus,
  FiPlus,
  FiShoppingBag,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import type { Book } from "@/types/book";

const MAX_QUANTITY = 10;

export function PurchasePanel({ book }: { book: Book }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wished, setWished] = useState(false);

  useEffect(() => {
    if (!added) return;
    const id = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(id);
  }, [added]);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="inline-flex items-center rounded-full border border-gold/40">
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="grid size-12 place-items-center rounded-full text-gold transition-colors hover:bg-gold/10"
        >
          <FiMinus />
        </button>
        <span className="w-10 text-center font-medium" aria-live="polite">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
          className="grid size-12 place-items-center rounded-full text-gold transition-colors hover:bg-gold/10"
        >
          <FiPlus />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setAdded(true)}
        className="btn-gold min-w-[13rem] flex-1"
      >
        {added ? <FiCheck /> : <FiShoppingBag />}
        {added
          ? "Added to cart"
          : `Add to cart · ${formatPrice(book.price * quantity)}`}
      </button>

      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-pressed={wished}
        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        onClick={() => setWished((value) => !value)}
        className="size-12 rounded-full border-gold/40 text-gold hover:bg-gold hover:text-background"
      >
        <FiHeart className={cn("size-5", wished && "fill-current")} />
      </Button>
    </div>
  );
}