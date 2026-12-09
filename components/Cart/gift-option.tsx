"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FiGift } from "react-icons/fi";
import { GIFT_NOTE_LIMIT, GIFT_WRAP_PRICE } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCart } from "../../app/providers/cart-provider";

export function GiftOption() {
  const { giftWrap, giftNote, setGiftWrap, setGiftNote } = useCart();

  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-5 shadow-card transition-colors duration-500",
        giftWrap ? "border-gold/60" : "border-gold/20",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
            <FiGift className="size-5" />
          </span>
          <div>
            <p className="font-serif text-lg">Gift wrap this order</p>
            <p className="text-sm text-muted-foreground">
              Hand-wrapped with a personal note · +
              {formatPrice(GIFT_WRAP_PRICE)}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={giftWrap}
          aria-label="Gift wrap this order"
          onClick={() => setGiftWrap(!giftWrap)}
          className={cn(
            "relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-300",
            giftWrap ? "border-gold bg-gold" : "border-gold/40 bg-muted",
          )}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className={cn(
              "absolute top-0.5 size-5 rounded-full bg-background shadow",
              giftWrap ? "right-0.5" : "left-0.5",
            )}
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {giftWrap && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <label
              htmlFor="gift-note"
              className="mt-5 block text-sm text-muted-foreground"
            >
              Your note (optional)
            </label>
            <textarea
              id="gift-note"
              value={giftNote}
              maxLength={GIFT_NOTE_LIMIT}
              rows={3}
              onChange={(event) => setGiftNote(event.target.value)}
              placeholder="Happy birthday! I thought of you when I saw this one."
              className="input-luxe mt-2 resize-none rounded-xl"
            />
            <p className="mt-1 text-right text-xs text-muted-foreground">
              {giftNote.length}/{GIFT_NOTE_LIMIT}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
