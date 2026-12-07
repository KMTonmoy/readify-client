"use client";

import { motion } from "framer-motion";
import { FiCheck, FiPackage } from "react-icons/fi";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type ShippingProgressProps = {
  progress: number;
  remaining: number;
};

export function ShippingProgress({ progress, remaining }: ShippingProgressProps) {
  const unlocked = remaining <= 0;
  const percent = `${Math.round(progress * 100)}%`;

  return (
    <div
      className={cn(
        "rounded-2xl border bg-card px-5 py-4 shadow-card transition-colors duration-500",
        unlocked ? "border-gold/60" : "border-gold/20"
      )}
    >
      <div className="flex items-center justify-between gap-4 text-sm">
        <p className="flex items-center gap-2">
          {unlocked ? (
            <FiCheck className="size-4 text-gold" />
          ) : (
            <FiPackage className="size-4 text-gold" />
          )}
          {unlocked ? (
            <span>
              You&rsquo;ve unlocked{" "}
              <span className="font-medium text-gold">free shipping</span>
            </span>
          ) : (
            <span className="text-muted-foreground">
              Add{" "}
              <span className="font-medium text-foreground">
                {formatPrice(remaining)}
              </span>{" "}
              more for free shipping
            </span>
          )}
        </p>
        <span className="shrink-0 text-xs text-muted-foreground">
          Free over {formatPrice(FREE_SHIPPING_THRESHOLD)}
        </span>
      </div>

      <div className="relative mt-5 h-1.5 rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light"
          initial={false}
          animate={{ width: percent }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
        />
        <motion.span
          aria-hidden
          className="absolute top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold bg-background text-gold shadow-gold-glow"
          initial={false}
          animate={{ left: percent }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
        >
          <FiPackage className="size-3.5" />
        </motion.span>
      </div>
    </div>
  );
}