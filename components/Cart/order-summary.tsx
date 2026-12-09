"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { FiArrowRight, FiLock, FiRefreshCw, FiTruck } from "react-icons/fi";
 
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCart } from "../../app/providers/cart-provider";
import { AnimatedPrice } from "./animated-price";
import { PromoCode } from "./promo-code";

const trust = [
  { icon: FiLock, label: "Secure checkout" },
  { icon: FiTruck, label: "Tracked delivery" },
  { icon: FiRefreshCw, label: "Easy returns" },
];

type RowProps = {
  label: ReactNode;
  children: ReactNode;
  accent?: boolean;
};

function Row({ label, children, accent }: RowProps) {
  return (
    <div className={cn("flex items-center justify-between", accent && "text-gold")}>
      <dt className={accent ? undefined : "text-muted-foreground"}>{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

export function OrderSummary() {
  const { totals, promo } = useCart();
  const saved = totals.savings + totals.discount;

  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute inset-x-8 -bottom-3 h-8 rounded-full bg-black/25 blur-2xl dark:bg-black/50"
      />
      <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-card p-6 shadow-card-hover sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--gold) 22%, transparent), transparent 70%)",
          }}
        />

        <h2 className="relative font-serif text-2xl">Order summary</h2>

        <dl className="relative mt-6 space-y-4 text-sm">
          <Row label="Subtotal">
            <AnimatedPrice value={totals.subtotal} />
          </Row>
          {totals.discount > 0 && (
            <Row label={`Promo ${promo}`} accent>
              −<AnimatedPrice value={totals.discount} />
            </Row>
          )}
          {totals.giftWrapFee > 0 && (
            <Row label="Gift wrap">{formatPrice(totals.giftWrapFee)}</Row>
          )}
          <Row label="Shipping">
            {totals.shipping === 0 ? (
              <span className="text-gold">Free</span>
            ) : (
              formatPrice(totals.shipping)
            )}
          </Row>
        </dl>

        <div className="divider-gold relative my-6" />

        <div className="relative flex items-baseline justify-between">
          <span className="font-serif text-lg">Total</span>
          <span className="font-serif text-3xl text-gold">
            <AnimatedPrice value={totals.total} />
          </span>
        </div>
        {saved > 0 && (
          <p className="relative mt-2 text-right text-xs text-gold">
            You&rsquo;re saving {formatPrice(saved)} on this order
          </p>
        )}

        <div className="relative mt-6">
          <PromoCode />
        </div>

        <Link href="/checkout" className="btn-gold relative mt-8 w-full">
          Proceed to checkout
          <FiArrowRight />
        </Link>
        <p className="relative mt-4 text-center text-xs text-muted-foreground">
          Taxes calculated at checkout
        </p>

        <ul className="relative mt-6 grid grid-cols-3 gap-3 border-t border-gold/15 pt-6 text-center text-xs text-muted-foreground">
          {trust.map(({ icon: Icon, label }) => (
            <li key={label} className="flex flex-col items-center gap-2">
              <Icon className="size-5 text-gold" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}