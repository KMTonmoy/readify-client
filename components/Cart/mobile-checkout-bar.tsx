"use client";

import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { AnimatedPrice } from "./animated-price";
import { useCart } from "../providers/cart-provider";
 

export function MobileCheckoutBar() {
  const { totals, count } = useCart();

  return (
    <div className="sticky bottom-0 z-30 -mx-5 mt-8 border-t border-gold/20 bg-background/85 px-5 py-3 backdrop-blur md:-mx-10 md:px-10 lg:hidden">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">
            {count} {count === 1 ? "title" : "titles"}
          </p>
          <p className="font-serif text-xl text-gold">
            <AnimatedPrice value={totals.total} />
          </p>
        </div>
        <Link href="/checkout" className="btn-gold">
          Checkout
          <FiArrowRight />
        </Link>
      </div>
    </div>
  );
}