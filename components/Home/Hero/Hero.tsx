"use client";

import Link from "next/link";
import { MotionConfig, motion, type Variants } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { BookOrbit } from "./book-orbit";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

export function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 60% at 75% 40%, color-mix(in srgb, var(--gold) 18%, transparent), transparent 70%)",
          }}
        />
        <div className="container-luxe grid items-center gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:py-24">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-xl"
          >
            <motion.h1 variants={item}>
              Books worth keeping on your shelf.
            </motion.h1>
            <motion.p
              variants={item}
              className="mt-6 text-lg text-muted-foreground"
            >
              Hand-picked fiction, non-fiction and rare editions, delivered in
              gift-ready packaging.
            </motion.p>
            <motion.div variants={item} className="mt-10 flex flex-wrap gap-4">
              <Link href="/books" className="btn-gold">
                Browse books
                <FiArrowRight />
              </Link>
              <Link href="/new-arrivals" className="btn-outline">
                New arrivals
              </Link>
            </motion.div>
          </motion.div>

          <BookOrbit />
        </div>
      </section>
    </MotionConfig>
  );
}
