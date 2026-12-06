"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiHeart, FiShoppingBag, FiStar } from "react-icons/fi";
 import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import type { Book } from "@/types/book";
import { BookCover } from "./book-cover";

type BookCardProps = {
  book: Book;
  onAddToCart?: (book: Book) => void;
  className?: string;
};

const pageEdge =
  "repeating-linear-gradient(0deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";

export function BookCard({ book, onAddToCart, className }: BookCardProps) {
  const [wished, setWished] = useState(false);
  const [added, setAdded] = useState(false);

  const href = `/books/${book.slug}`;
  const discount = book.oldPrice
    ? Math.round((1 - book.price / book.oldPrice) * 100)
    : 0;

  useEffect(() => {
    if (!added) return;
    const id = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(id);
  }, [added]);

  function handleAdd() {
    onAddToCart?.(book);
    setAdded(true);
  }

  return (
    <motion.article
      whileHover={{ y: -8 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gold/20 bg-card shadow-card transition-[box-shadow,border-color] duration-500 hover:border-gold/50 hover:shadow-card-hover",
        className
      )}
    >
      <div
        className="relative px-9 pb-8 pt-10"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 72%)",
        }}
      >
        {book.badge && (
          <span className="absolute left-0 top-5 z-10 rounded-r-full bg-gold py-1 pl-4 pr-3 text-[11px] font-semibold uppercase tracking-wider text-background shadow-md">
            {book.badge}
          </span>
        )}

        <button
          type="button"
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          onClick={() => setWished((value) => !value)}
          className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-gold/30 bg-background/70 text-foreground backdrop-blur transition-colors duration-300 hover:border-gold hover:text-gold"
        >
          <FiHeart className={cn("size-4", wished && "fill-current text-gold")} />
        </button>

        <div
          aria-hidden
          className="absolute inset-x-12 bottom-6 h-5 rounded-full bg-black/40 blur-xl transition-all duration-500 group-hover:inset-x-16 group-hover:bg-black/55 dark:bg-black/60"
        />

        <Link
          href={href}
          aria-label={`View ${book.title}`}
          className="relative block [perspective:900px]"
        >
          <div className="relative aspect-[2/3] rounded-[2px_6px_6px_2px] shadow-book transition-transform duration-500 ease-out group-hover:[transform:rotateY(-12deg)_translateY(-6px)]">
            <div
              className="absolute inset-y-1 -right-1.5 w-2 rounded-r-sm"
              style={{ background: pageEdge }}
            />
            <div className="relative size-full overflow-hidden rounded-[2px_6px_6px_2px]">
              <BookCover book={book} />
              <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/40 via-white/10 to-transparent" />
              <div className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.2)_50%,transparent_65%)] transition-transform duration-1000 ease-out group-hover:translate-x-full" />
            </div>
          </div>
        </Link>
      </div>

      <div className="flex flex-1 flex-col border-t border-gold/15 p-5">
        <p className="text-sm text-muted-foreground">{book.author}</p>

        <Link href={href} className="mt-1">
          <h3 className="line-clamp-2 min-h-[3.4rem] text-xl leading-snug transition-colors duration-300 group-hover:text-gold">
            {book.title}
          </h3>
        </Link>

        <div className="mt-3 flex items-center gap-2">
          <div
            role="img"
            aria-label={`Rated ${book.rating} out of 5`}
            className="flex gap-0.5"
          >
            {Array.from({ length: 5 }, (_, i) => (
              <FiStar
                key={i}
                className={cn(
                  "size-3.5",
                  i < Math.round(book.rating)
                    ? "fill-current text-gold"
                    : "text-muted-foreground/40"
                )}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {book.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            {discount > 0 && (
              <span className="mb-1 block text-xs font-medium text-gold">
                Save {discount}%
              </span>
            )}
            <p className="flex items-baseline gap-2">
              <span className="font-serif text-2xl">
                {formatPrice(book.price)}
              </span>
              {book.oldPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(book.oldPrice)}
                </span>
              )}
            </p>
          </div>

          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label={`Add ${book.title} to cart`}
            onClick={handleAdd}
            className="size-11 shrink-0 rounded-full border-gold/50 text-gold hover:bg-gold hover:text-background"
          >
            {added ? (
              <FiCheck className="size-5" />
            ) : (
              <FiShoppingBag className="size-5" />
            )}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}