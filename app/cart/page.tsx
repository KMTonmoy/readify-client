"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  FiArrowRight,
  FiChevronRight,
  FiGift,
  FiMinus,
  FiPlus,
  FiShield,
  FiShoppingBag,
  FiTag,
  FiTrash2,
  FiTruck,
} from "react-icons/fi";

import { formatPrice } from "@/lib/format";
import { BookCover } from "@/components/Home/Books/book-cover";
import { Reveal } from "@/components/Home/Books/reveal";
import type { Book } from "@/types/book";

type CartItem = { book: Book; qty: number };

const demoItems: CartItem[] = [
  {
    qty: 1,
    book: {
      id: "1",
      slug: "atomic-habits",
      title: "Atomic Habits",
      author: "James Clear",
      price: 24.5,
      rating: 4.8,
      category: "self-help",
      cover: "linear-gradient(145deg, #1f3a3d, #0f2124)",
      text: "#f6f1e7",
      accent: "#f2b84b",
      image: "",
      badge: "Bestseller",
    } as Book,
  },
  {
    qty: 2,
    book: {
      id: "2",
      slug: "the-alchemist",
      title: "The Alchemist",
      author: "Paulo Coelho",
      price: 18.0,
      rating: 4.7,
      category: "fiction",
      cover: "linear-gradient(160deg, #20305b, #0e1630 80%)",
      text: "#f3e6c4",
      accent: "#e2b65c",
      image: "",
    } as Book,
  },
];

const FREE_SHIPPING_THRESHOLD = 60;
const SHIPPING_FLAT = 6;
const EASE_LUXE = [0.22, 1, 0.36, 1] as const;
const BOOK_D = 22;

function TiltBook({
  book,
  className = "",
}: {
  book: Book;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -22, y: px * 26 });
  }

  function onLeave() {
    setTilt({ x: 0, y: 0 });
  }

  return (
    <div
      className={`relative [perspective:900px] ${className}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div
        aria-hidden
        className="absolute inset-x-2 -bottom-2 h-4 rounded-full bg-black/40 blur-xl dark:bg-black/60"
      />

      <motion.div
        className="relative aspect-[2/3] w-full"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateX: tilt.x,
          rotateY: tilt.y,
          rotateZ: tilt.y * 0.06,
        }}
        transition={{ type: "spring", stiffness: 220, damping: 18 }}
      >
        <div
          className="absolute inset-0 overflow-hidden rounded-[2px_6px_6px_2px] shadow-book"
          style={{ transform: `translateZ(${BOOK_D / 2}px)` }}
        >
          <BookCover book={book} />
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/45 via-white/10 to-transparent"
          />
          <span
            aria-hidden
            className="absolute inset-0 opacity-0 transition-opacity duration-500 hover:opacity-100"
            style={{
              background:
                "linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)",
            }}
          />
        </div>

        <div
          className="absolute inset-0 rounded-[6px_2px_2px_6px]"
          style={{
            transform: `translateZ(${-BOOK_D / 2}px) rotateY(180deg)`,
            background: book.cover,
          }}
        />

        <div
          className="absolute flex items-center justify-center overflow-hidden"
          style={{
            width: BOOK_D,
            height: "100%",
            left: `calc(50% - ${BOOK_D / 2}px)`,
            transform: `rotateY(-90deg) translateZ(${BOOK_D / 2}px)`,
            background: book.cover,
          }}
        >
          <span
            className="whitespace-nowrap font-serif text-[9px] tracking-[0.3em]"
            style={{
              writingMode: "vertical-rl",
              color: book.text,
            }}
          >
            {book.title}
          </span>
        </div>

        <div
          className="absolute"
          style={{
            width: BOOK_D - 4,
            height: "calc(100% - 4px)",
            left: "50%",
            top: 2,
            marginLeft: -(BOOK_D - 4) / 2,
            transform: `rotateY(90deg) translateZ(${BOOK_D / 2 - 2}px)`,
            background:
              "repeating-linear-gradient(90deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)",
          }}
        />

        <div
          className="absolute"
          style={{
            width: "calc(100% - 4px)",
            height: BOOK_D - 4,
            left: 2,
            bottom: 0,
            transform: `rotateX(90deg) translateZ(${BOOK_D / 2 - 2}px)`,
            background:
              "repeating-linear-gradient(0deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)",
          }}
        />
      </motion.div>
    </div>
  );
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(demoItems);
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const subtotal = items.reduce((s, it) => s + it.book.price * it.qty, 0);
  const itemCount = items.reduce((s, it) => s + it.qty, 0);
  const promoDiscount = promoApplied ? subtotal * 0.1 : 0;
  const shipping =
    subtotal === 0 || subtotal - promoDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FLAT;
  const total = subtotal - promoDiscount + shipping;
  const remainingForFree = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - (subtotal - promoDiscount),
  );
  const shippingProgress = Math.min(
    100,
    ((subtotal - promoDiscount) / FREE_SHIPPING_THRESHOLD) * 100,
  );

  function updateQty(id: string, delta: number) {
    setItems((prev) =>
      prev
        .map((it) =>
          it.book.id === id ? { ...it, qty: Math.max(1, it.qty + delta) } : it,
        )
        .filter((it) => it.qty > 0),
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.book.id !== id));
  }

  function applyPromo() {
    const code = promo.trim().toUpperCase();
    if (code === "READIFY10") {
      setPromoApplied(true);
      setPromoError("");
    } else {
      setPromoError("That code isn't valid. Try READIFY10.");
      setPromoApplied(false);
    }
  }

  if (items.length === 0) {
    return (
      <section className="section-luxe">
        <div className="container-luxe">
          <Reveal>
            <div className="relative mx-auto flex max-w-xl flex-col items-center overflow-hidden rounded-3xl border border-dashed border-gold/30 px-6 py-20 text-center">
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-20 left-1/2 size-72 -translate-x-1/2 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, color-mix(in srgb, var(--gold) 20%, transparent), transparent 70%)",
                }}
              />
              <motion.span
                className="relative grid size-20 place-items-center rounded-full border border-gold/40 text-gold"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <FiShoppingBag className="size-9" />
              </motion.span>
              <h1 className="relative mt-8 text-4xl">Your bag is empty</h1>
              <p className="relative mt-3 max-w-sm text-muted-foreground">
                Looks like you haven&rsquo;t added any books yet. Explore the
                collection and find something worth keeping.
              </p>
              <div className="relative mt-10 flex flex-wrap justify-center gap-4">
                <Link href="/books" className="btn-gold">
                  Browse books
                  <FiArrowRight />
                </Link>
                <Link href="/categories" className="btn-outline">
                  Shop by category
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-gold/15">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 80% at 80% 20%, color-mix(in srgb, var(--gold) 18%, transparent), transparent 70%)",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 -left-4 -z-10 select-none whitespace-nowrap font-serif text-[8rem] leading-none text-gold/[0.06] sm:text-[13rem] lg:text-[16rem]"
        >
          Your bag
        </span>

        <div className="container-luxe py-12 lg:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-gold">
              Home
            </Link>
            <FiChevronRight className="size-3.5" />
            <span className="text-foreground">Cart</span>
          </nav>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-3 text-sm font-medium text-gold">
                <span aria-hidden className="h-px w-10 bg-gold" />
                Your selection
              </p>
              <h1 className="mt-4">Shopping bag</h1>
              <p className="mt-2 text-muted-foreground">
                {itemCount} {itemCount === 1 ? "title" : "titles"} in your bag
              </p>
            </div>
            <Link
              href="/books"
              className="group inline-flex items-center gap-2 border-b border-gold/40 pb-1 text-sm font-medium text-gold transition-colors duration-300 hover:border-gold"
            >
              Continue shopping
              <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-luxe">
        <div className="container-luxe">
          <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl">Items</h2>
                <p className="text-sm text-muted-foreground">Prices in USD</p>
              </div>

              <ul className="space-y-5">
                <AnimatePresence initial={false}>
                  {items.map(({ book, qty }) => (
                    <motion.li
                      key={book.id}
                      layout
                      initial={{ opacity: 0, y: 16, rotateX: -6 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      exit={{
                        opacity: 0,
                        x: -28,
                        transition: { duration: 0.25 },
                      }}
                      transition={{ duration: 0.45, ease: EASE_LUXE }}
                      className="card-luxe group relative grid grid-cols-[auto_1fr] items-start gap-5 overflow-hidden rounded-2xl p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                        style={{
                          background:
                            "radial-gradient(circle, color-mix(in srgb, var(--gold) 30%, transparent), transparent 70%)",
                        }}
                      />

                      <Link
                        href={`/books/${book.slug}`}
                        aria-label={`View ${book.title}`}
                        className="relative block w-20 shrink-0 sm:w-24"
                      >
                        <TiltBook book={book} />
                      </Link>

                      <div className="min-w-0">
                        <Link href={`/books/${book.slug}`}>
                          <h3 className="font-serif text-xl leading-tight transition-colors hover:text-gold">
                            {book.title}
                          </h3>
                        </Link>
                        <p className="mt-1 text-sm text-muted-foreground">
                          by {book.author}
                        </p>
                        {book.badge && (
                          <span className="mt-2 inline-block rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gold">
                            {book.badge}
                          </span>
                        )}
                        <p className="mt-3 font-serif text-lg text-gold sm:hidden">
                          {formatPrice(book.price * qty)}
                        </p>
                      </div>

                      <div className="col-span-2 flex items-center justify-between gap-4 border-t border-gold/15 pt-4 sm:col-span-1 sm:flex-col sm:items-end sm:border-none sm:pt-0">
                        <p className="hidden font-serif text-xl text-gold sm:block">
                          {formatPrice(book.price * qty)}
                        </p>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded-full border border-gold/30">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${book.title}`}
                              onClick={() => updateQty(book.id, -1)}
                              disabled={qty <= 1}
                              className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:text-gold disabled:opacity-40"
                            >
                              <FiMinus className="size-4" />
                            </button>
                            <span
                              aria-live="polite"
                              className="w-8 text-center text-sm font-medium"
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${book.title}`}
                              onClick={() => updateQty(book.id, 1)}
                              className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:text-gold"
                            >
                              <FiPlus className="size-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${book.title} from cart`}
                            onClick={() => removeItem(book.id)}
                            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <FiTrash2 className="size-4" />
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>

              <div className="mt-6 flex items-center justify-between rounded-2xl border border-dashed border-gold/30 bg-card/60 px-5 py-4">
                <div className="flex items-center gap-3 text-sm">
                  <FiTruck className="size-5 shrink-0 text-gold" />
                  {remainingForFree > 0 ? (
                    <span className="text-muted-foreground">
                      Add{" "}
                      <span className="font-medium text-foreground">
                        {formatPrice(remainingForFree)}
                      </span>{" "}
                      more for free shipping
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      You&rsquo;ve unlocked{" "}
                      <span className="font-medium text-gold">
                        free shipping
                      </span>
                    </span>
                  )}
                </div>
                <div className="hidden h-1.5 w-32 overflow-hidden rounded-full bg-muted sm:block">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light"
                    initial={false}
                    animate={{ width: `${shippingProgress}%` }}
                    transition={{ duration: 0.6, ease: EASE_LUXE }}
                  />
                </div>
              </div>
            </div>

            <aside className="lg:sticky lg:top-40 lg:self-start">
              <div className="relative [perspective:1200px]">
                <div
                  aria-hidden
                  className="absolute inset-x-6 -bottom-3 h-8 rounded-full bg-black/25 blur-2xl dark:bg-black/50"
                />
                <motion.div
                  className="card-luxe relative rounded-2xl p-6 sm:p-8"
                  initial={{ rotateX: 6, y: 20, opacity: 0 }}
                  animate={{ rotateX: 0, y: 0, opacity: 1 }}
                  transition={{ duration: 0.7, ease: EASE_LUXE }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <h2 className="font-serif text-2xl">Order summary</h2>

                  <dl className="mt-6 space-y-4 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Subtotal</dt>
                      <dd className="font-medium">{formatPrice(subtotal)}</dd>
                    </div>

                    {promoApplied && (
                      <div className="flex items-center justify-between text-gold">
                        <dt className="flex items-center gap-2">
                          <FiTag className="size-3.5" />
                          Promo READIFY10
                        </dt>
                        <dd className="font-medium">
                          −{formatPrice(promoDiscount)}
                        </dd>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <dt className="text-muted-foreground">Shipping</dt>
                      <dd className="font-medium">
                        {shipping === 0 ? (
                          <span className="text-gold">Free</span>
                        ) : (
                          formatPrice(shipping)
                        )}
                      </dd>
                    </div>

                    <div className="divider-gold my-2" />

                    <div className="flex items-baseline justify-between">
                      <dt className="font-serif text-lg">Total</dt>
                      <dd className="font-serif text-2xl text-gold">
                        {formatPrice(total)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6">
                    <label
                      htmlFor="promo"
                      className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground"
                    >
                      Promo code
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="promo"
                        type="text"
                        value={promo}
                        onChange={(e) => {
                          setPromo(e.target.value);
                          setPromoError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            applyPromo();
                          }
                        }}
                        placeholder="Enter code"
                        className="input-luxe"
                        aria-invalid={Boolean(promoError)}
                        aria-describedby={
                          promoError ? "promo-error" : undefined
                        }
                      />
                      <button
                        type="button"
                        onClick={applyPromo}
                        disabled={!promo.trim()}
                        className="btn-outline shrink-0 !px-4 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Apply
                      </button>
                    </div>
                    {promoError && (
                      <p
                        id="promo-error"
                        role="alert"
                        className="mt-2 text-xs text-destructive"
                      >
                        {promoError}
                      </p>
                    )}
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-gold mt-8 w-full"
                  >
                    Proceed to checkout
                    <FiArrowRight />
                  </motion.button>

                  <p className="mt-4 text-center text-xs text-muted-foreground">
                    Taxes calculated at checkout
                  </p>

                  <div className="mt-6 grid grid-cols-3 gap-3 border-t border-gold/15 pt-6 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <FiGift className="size-5 text-gold" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Gift wrap
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <FiTruck className="size-5 text-gold" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Tracked
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <FiShield className="size-5 text-gold" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Secure
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="pb-20 lg:pb-32">
        <div className="container-luxe">
          <Reveal>
            <div
              className="relative isolate overflow-hidden rounded-3xl border border-gold/30 px-6 py-14 text-center md:px-16 md:py-16"
              style={{
                background:
                  "radial-gradient(70% 90% at 50% 0%, color-mix(in srgb, var(--gold) 22%, transparent), transparent 70%), var(--card)",
              }}
            >
              <p className="text-xs uppercase tracking-[0.3em] text-gold">
                Gifting made easy
              </p>
              <h2 className="mx-auto mt-4 max-w-2xl">
                Make it a gift worth remembering.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
                Add a personal note at checkout and we&rsquo;ll wrap your books
                by hand before they ship.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href="/books" className="btn-gold">
                  Keep browsing
                  <FiArrowRight />
                </Link>
                <Link href="/categories" className="btn-outline">
                  Explore collections
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}