"use client";

import { AnimatePresence } from "framer-motion";
import { CartSkeleton } from "./cart-skeleton";
import { EmptyCart } from "./empty-cart";
import { CartSuggestions } from "./cart-suggestions";
import { CartHero } from "./cart-hero";
import { ShippingProgress } from "./shipping-progress";
import { CartItem } from "./cart-item";
import { GiftOption } from "./gift-option";
import { OrderSummary } from "./order-summary";
import { MobileCheckoutBar } from "./mobile-checkout-bar";
import { useCart } from "@/providers/cart-provider";

export function CartView() {
  const { hydrated, lines, count, totals, clear } = useCart();

  if (!hydrated) return <CartSkeleton />;

  if (lines.length === 0) {
    return (
      <>
        <EmptyCart />
        <CartSuggestions
          eyebrow="Popular picks"
          title="Start your collection"
        />
      </>
    );
  }

  return (
    <>
      <CartHero count={count} />

      <section className="section-luxe pb-16 pt-10 lg:pb-24 lg:pt-14">
        <div className="container-luxe">
          <div className="grid items-start gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
            <div className="space-y-6">
              <ShippingProgress
                progress={totals.progress}
                remaining={totals.remainingForFree}
              />

              <div className="flex items-center justify-between">
                <h2 className="text-2xl">Items</h2>
                <button
                  type="button"
                  onClick={clear}
                  className="text-sm text-muted-foreground transition-colors hover:text-destructive"
                >
                  Clear bag
                </button>
              </div>

              <ul className="space-y-5">
                <AnimatePresence initial={false}>
                  {lines.map((line) => (
                    <CartItem key={line.book.id} line={line} />
                  ))}
                </AnimatePresence>
              </ul>

              <GiftOption />
            </div>

            <aside className="lg:sticky lg:top-28">
              <OrderSummary />
            </aside>
          </div>

          <MobileCheckoutBar />
        </div>
      </section>

      <CartSuggestions
        eyebrow="Complete your order"
        title="You may also like"
      />
    </>
  );
}
