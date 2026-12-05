"use client";

import Link from "next/link";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { FiArrowRight, FiFeather } from "react-icons/fi";

const WIDTH = 260;
const HEIGHT = 380;
const DEPTH = 56;

const pageLinesVertical =
  "repeating-linear-gradient(90deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";
const pageLinesHorizontal =
  "repeating-linear-gradient(0deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";

const sparkles = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 47) % 100,
  top: 15 + ((i * 31) % 75),
  size: 2 + (i % 4),
  delay: (i % 11) * 0.45,
  duration: 4 + (i % 5),
  lift: 60 + (i % 4) * 25,
}));

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

function Sparkles() {
  return (
    <div className="pointer-events-none absolute inset-0 motion-reduce:hidden">
      {sparkles.map((s, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-gold-light shadow-gold-glow"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
          }}
          initial={{ opacity: 0 }}
          animate={{
            y: [0, -s.lift],
            opacity: [0, 1, 0],
            scale: [0.4, 1, 0.4],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function Book3D() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 90, damping: 16 });
  const smoothY = useSpring(y, { stiffness: 90, damping: 16 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [8, 52]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -20]);
  const sheenX = useTransform(smoothX, [-0.5, 0.5], [-200, 300]);

  function handleMove(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative flex h-[32rem] items-center justify-center"
    >
      <motion.div
        aria-hidden
        className="absolute size-[26rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--gold) 45%, transparent), transparent 65%)",
        }}
        animate={{ opacity: [0.5, 0.95, 0.5], scale: [1, 1.12, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        aria-hidden
        className="absolute size-[24rem] rounded-full border border-dashed border-gold/50"
        animate={{ rotate: 360 }}
        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
      />

      <Sparkles />

      <motion.div
        aria-hidden
        className="absolute bottom-12 h-6 w-56 rounded-full bg-black/40 blur-xl dark:bg-black/60"
        animate={{ scaleX: [1, 0.82, 1], opacity: [0.6, 0.35, 0.6] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="relative"
        style={{ width: WIDTH, height: HEIGHT, perspective: 1600 }}
        animate={{ y: [0, -16, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.div
          className="absolute inset-0"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        >
          <div
            className="absolute inset-0 overflow-hidden rounded-[2px_6px_6px_2px]"
            style={{
              transform: `translateZ(${DEPTH / 2}px)`,
              background: "linear-gradient(135deg, #6b2433 0%, #3b121b 75%)",
              backfaceVisibility: "hidden",
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(0,0,0,0.5), transparent 9%)",
              }}
            />
            <div className="absolute inset-3 border border-[#c9a45c]/60" />
            <div className="absolute inset-0 flex flex-col items-center justify-between px-8 py-10 text-center">
              <span className="font-serif text-xs tracking-[0.4em] text-[#e2c98f]">
                READIFY
              </span>
              <div>
                <p className="font-serif text-4xl leading-tight text-[#e2c98f]">
                  Ember
                  <br />
                  &amp; Ink
                </p>
                <div className="mx-auto my-5 h-px w-16 bg-[#c9a45c]" />
                <p className="font-serif text-sm italic text-[#e2c98f]/80">
                  A novel
                </p>
              </div>
              <FiFeather className="size-6 text-[#c9a45c]" />
            </div>
            <motion.div
              className="absolute inset-y-0 left-0 w-1/2"
              style={{
                x: sheenX,
                background:
                  "linear-gradient(100deg, transparent, rgba(255,255,255,0.28), transparent)",
              }}
            />
          </div>

          <div
            className="absolute inset-0 rounded-[6px_2px_2px_6px]"
            style={{
              transform: `translateZ(${-DEPTH / 2}px) rotateY(180deg)`,
              background: "#3b121b",
              backfaceVisibility: "hidden",
            }}
          />

          <div
            className="absolute flex items-center justify-center"
            style={{
              width: DEPTH,
              height: HEIGHT,
              left: (WIDTH - DEPTH) / 2,
              top: 0,
              transform: `rotateY(-90deg) translateZ(${WIDTH / 2}px)`,
              background:
                "linear-gradient(90deg, #2a0c13, #5a1f2b 50%, #2a0c13)",
              backfaceVisibility: "hidden",
            }}
          >
            <span
              className="font-serif text-sm tracking-[0.3em] text-[#e2c98f]"
              style={{ writingMode: "vertical-rl" }}
            >
              Readify
            </span>
          </div>

          <div
            className="absolute"
            style={{
              width: DEPTH - 6,
              height: HEIGHT - 8,
              left: (WIDTH - (DEPTH - 6)) / 2,
              top: 4,
              transform: `rotateY(90deg) translateZ(${WIDTH / 2 - 3}px)`,
              background: pageLinesVertical,
              backfaceVisibility: "hidden",
            }}
          />

          <div
            className="absolute"
            style={{
              width: WIDTH - 6,
              height: DEPTH - 6,
              left: 3,
              top: (HEIGHT - (DEPTH - 6)) / 2,
              transform: `rotateX(90deg) translateZ(${HEIGHT / 2 - 4}px)`,
              background: pageLinesHorizontal,
              backfaceVisibility: "hidden",
            }}
          />

          <div
            className="absolute"
            style={{
              width: WIDTH - 6,
              height: DEPTH - 6,
              left: 3,
              top: (HEIGHT - (DEPTH - 6)) / 2,
              transform: `rotateX(-90deg) translateZ(${HEIGHT / 2 - 4}px)`,
              background: pageLinesHorizontal,
              backfaceVisibility: "hidden",
            }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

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
        <div className="container-luxe grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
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

          <Book3D />
        </div>
      </section>
    </MotionConfig>
  );
}