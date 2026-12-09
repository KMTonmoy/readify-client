"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FiTrash2 } from "react-icons/fi";

import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { MAX_QTY } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { CartLine } from "@/types/cart";
import { useCart } from "../../app/providers/cart-provider";
import { BookCover } from "../Home/Books/book-cover";
import { AnimatedPrice } from "./animated-price";

const pageEdge =
  "repeating-linear-gradient(0deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";

export function CartItem({ line }: { line: CartLine }) {
  const { setQty, removeItem } = useCart();
  const { book, qty } = line;
  const href = `/books/${book.slug}`;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -32, transition: { duration: 0.25 } }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="group relative overflow-hidden rounded-2xl border border-gold/20 bg-card p-4 shadow-card transition-[box-shadow,border-color] duration-500 hover:border-gold/50 hover:shadow-card-hover sm:p-5"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--gold) 30%, transparent), transparent 70%)",
        }}
      />

      <div className="relative grid grid-cols-[5.5rem_1fr] gap-4 sm:grid-cols-[7rem_1fr_auto] sm:gap-6">
        <Link
          href={href}
          aria-label={`View ${book.title}`}
          className="relative block h-fit [perspective:700px]"
        >
          <div
            aria-hidden
            className="absolute inset-x-1 -bottom-2 h-3 rounded-full bg-black/40 blur-lg dark:bg-black/60"
          />
          <div className="relative aspect-[2/3] rounded-[2px_6px_6px_2px] shadow-book transition-transform duration-500 ease-out group-hover:[transform:rotateY(-14deg)]">
            <div
              className="absolute inset-y-0.5 -right-1 w-1.5 rounded-r-sm"
              style={{ background: pageEdge }}
            />
            <div className="relative size-full overflow-hidden rounded-[2px_6px_6px_2px]">
              <div className="absolute left-0 top-0 h-[405px] w-[270px] origin-top-left scale-[0.326] sm:scale-[0.415]">
                <BookCover book={book} />
              </div>
              <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
            </div>
          </div>
        </Link>

        <div className="min-w-0">
          {book.badge && (
            <span className="mb-2 inline-block rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[11px] font-medium text-gold">
              {book.badge}
            </span>
          )}
          <Link href={href}>
            <h3 className="font-serif text-xl leading-tight transition-colors hover:text-gold">
              {book.title}
            </h3>
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">by {book.author}</p>
          <p className="mt-3 flex items-baseline gap-2 text-sm">
            <span>{formatPrice(book.price)} each</span>
            {book.oldPrice && (
              <span className="text-muted-foreground line-through">
                {formatPrice(book.oldPrice)}
              </span>
            )}
          </p>
        </div>

        <div className="col-span-2 flex items-center justify-between gap-4 border-t border-gold/15 pt-4 sm:col-span-1 sm:flex-col sm:items-end sm:justify-between sm:border-0 sm:pt-0">
          <p className="font-serif text-xl text-gold">
            <AnimatedPrice value={book.price * qty} />
          </p>

          <div className="flex items-center gap-3">
            <QuantityStepper
              size="sm"
              value={qty}
              max={MAX_QTY}
              label={book.title}
              onChange={(next) => setQty(book.slug, next)}
            />
            <button
              type="button"
              aria-label={`Remove ${book.title} from cart`}
              onClick={() => removeItem(book.slug)}
              className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <FiTrash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
