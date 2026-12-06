"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { Book } from "@/types/book";
import { BookCover } from "./book-cover";

const W = 300;
const H = 450;
const D = 54;

const pageLinesVertical =
  "repeating-linear-gradient(90deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";
const pageLinesHorizontal =
  "repeating-linear-gradient(0deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";

export function BookShowcase({ book }: { book: Book }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 110, damping: 16 });
  const smoothY = useSpring(y, { stiffness: 110, damping: 16 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 34]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -14]);
  const sheenX = useTransform(smoothX, [-0.5, 0.5], [-300, 300]);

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
      className="relative mx-auto flex h-[34rem] w-full max-w-xl items-center justify-center overflow-hidden rounded-3xl border border-gold/20"
      style={{
        background:
          "radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--gold) 22%, transparent), transparent 70%)",
      }}
    >
      <div
        aria-hidden
        className="absolute bottom-16 h-8 w-64 rounded-full bg-black/45 blur-2xl dark:bg-black/65"
      />

      <div
        className="origin-center scale-[0.78] sm:scale-100"
        style={{ width: W, height: H, perspective: 1600 }}
      >
        <motion.div
          className="relative size-full"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        >
          <div
            className="absolute inset-0 overflow-hidden rounded-[2px_8px_8px_2px]"
            style={{
              transform: `translateZ(${D / 2}px)`,
              backfaceVisibility: "hidden",
            }}
          >
            <BookCover book={book} />
            <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
            <motion.div
              className="absolute inset-y-0 left-0 w-1/2"
              style={{
                x: sheenX,
                background:
                  "linear-gradient(100deg, transparent, rgba(255,255,255,0.22), transparent)",
              }}
            />
          </div>

          <div
            className="absolute flex items-center justify-center overflow-hidden"
            style={{
              width: D,
              height: H,
              left: (W - D) / 2,
              top: 0,
              transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
              background: book.cover,
              backfaceVisibility: "hidden",
            }}
          >
            <div className="absolute inset-0 bg-black/30" />
            <span
              className="relative whitespace-nowrap font-serif text-sm tracking-[0.25em]"
              style={{ writingMode: "vertical-rl", color: book.text }}
            >
              {book.title}
            </span>
          </div>

          <div
            className="absolute"
            style={{
              width: D - 6,
              height: H - 8,
              left: (W - (D - 6)) / 2,
              top: 4,
              transform: `rotateY(90deg) translateZ(${W / 2 - 3}px)`,
              background: pageLinesVertical,
              backfaceVisibility: "hidden",
            }}
          />

          <div
            className="absolute"
            style={{
              width: W - 6,
              height: D - 6,
              left: 3,
              top: (H - (D - 6)) / 2,
              transform: `rotateX(90deg) translateZ(${H / 2 - 4}px)`,
              background: pageLinesHorizontal,
              backfaceVisibility: "hidden",
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}
