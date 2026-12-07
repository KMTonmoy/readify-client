"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiShoppingBag } from "react-icons/fi";

export function EmptyCart() {
  return (
    <section className="section-luxe pb-10">
      <div className="container-luxe">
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
            <Link href="/books?category=fiction" className="btn-outline">
              Explore fiction
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}