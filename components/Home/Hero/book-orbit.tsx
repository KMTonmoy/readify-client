"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { cn } from "@/lib/utils";

const BOOK_W = 280;
const BOOK_H = 424;
const BOOK_D = 62;
const ORBIT_X = 330;
const ORBIT_Z = 240;
const TURN = 40;
const EDGE = 105;
const STAGE_W = 1000;
const STAGE_H = 580;
const AUTO_MS = 4800;

const pagesVertical =
  "repeating-linear-gradient(90deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";
const pagesHorizontal =
  "repeating-linear-gradient(0deg, #efe6d2 0px, #efe6d2 2px, #d8ccb0 3px)";

type BookData = {
  slug: string;
  title: string;
  author: string;
  tagline: string;
  layout: "bold" | "ornate" | "split" | "minimal" | "stripe";
  cover: string;
  secondary: string;
  spine: string;
  accent: string;
  text: string;
  glow: string;
  image?: string;
};

const books: BookData[] = [
  {
    slug: "atomic-habits",
    title: "Atomic Habits",
    author: "James Clear",
    tagline: "Small habits. Big change.",
    layout: "bold",
    cover: "linear-gradient(145deg, #1f3a3d, #0f2124)",
    secondary: "#2d5a5e",
    spine: "linear-gradient(90deg, #0a1a1c, #1f3a3d 50%, #0a1a1c)",
    accent: "#f2b84b",
    text: "#f6f1e7",
    glow: "rgba(242,184,75,0.38)",
  },
  {
    slug: "the-alchemist",
    title: "The Alchemist",
    author: "Paulo Coelho",
    tagline: "A journey across the desert",
    layout: "ornate",
    cover: "linear-gradient(160deg, #20305b, #0e1630 80%)",
    secondary: "#2e4a8a",
    spine: "linear-gradient(90deg, #0a1128, #20305b 50%, #0a1128)",
    accent: "#e2b65c",
    text: "#f3e6c4",
    glow: "rgba(70,110,210,0.4)",
  },
  {
    slug: "rich-dad-poor-dad",
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    tagline: "Lessons on money",
    layout: "split",
    cover: "#121212",
    secondary: "#1f6b43",
    spine: "linear-gradient(90deg, #0c3f27, #1f6b43 50%, #0c3f27)",
    accent: "#e8d28a",
    text: "#f6f1e7",
    glow: "rgba(40,170,100,0.36)",
  },
  {
    slug: "deep-work",
    title: "Deep Work",
    author: "Cal Newport",
    tagline: "Rules for focused success",
    layout: "minimal",
    cover: "linear-gradient(150deg, #efe6d2, #d9ccae)",
    secondary: "#c0392b",
    spine: "linear-gradient(90deg, #b9ab8a, #e6dcc3 50%, #b9ab8a)",
    accent: "#c0392b",
    text: "#1c1c1c",
    glow: "rgba(192,57,43,0.34)",
  },
  {
    slug: "the-psychology-of-money",
    title: "The Psychology of Money",
    author: "Morgan Housel",
    tagline: "Timeless lessons on wealth",
    layout: "stripe",
    cover: "linear-gradient(160deg, #4a1424, #2a0a14)",
    secondary: "#7a2238",
    spine: "linear-gradient(90deg, #22070f, #4a1424 50%, #22070f)",
    accent: "#f0c987",
    text: "#faf0e1",
    glow: "rgba(240,201,135,0.36)",
  },
];

const COUNT = books.length;

const sparkles = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 47) % 100,
  top: 15 + ((i * 31) % 75),
  size: 2 + (i % 4),
  delay: (i % 11) * 0.45,
  duration: 4 + (i % 5),
  lift: 60 + (i % 4) * 25,
}));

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

function OrbitRing({
  orbit,
  spread,
}: {
  orbit: MotionValue<number>;
  spread: MotionValue<number>;
}) {
  const width = useTransform(spread, (s) => ORBIT_X * 2 * s);
  const left = useTransform(spread, (s) => -ORBIT_X * s);
  const dotX = useTransform([orbit, spread], ([o, s]: number[]) => {
    const a = ((0.5 - o) * 2 * Math.PI) / COUNT;
    return Math.sin(a) * ORBIT_X * s;
  });
  const dotY = useTransform(orbit, (o) => {
    const a = ((0.5 - o) * 2 * Math.PI) / COUNT;
    return Math.cos(a) * ORBIT_Z;
  });

  return (
    <motion.div
      aria-hidden
      className="absolute"
      style={{
        left,
        top: BOOK_H / 2 + 2 - ORBIT_Z,
        width,
        height: ORBIT_Z * 2,
        z: -ORBIT_Z,
        rotateX: 90,
      }}
    >
      <div
        className="absolute inset-0 rounded-full border border-gold/45"
        style={{ boxShadow: "0 0 50px rgba(226,182,92,0.22)" }}
      />
      <div className="absolute inset-[9%] rounded-full border border-dashed border-gold/30" />
      <div
        className="absolute inset-[14%] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(226,182,92,0.2), transparent 70%)",
        }}
      />
      <motion.span
        className="absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 size-3 rounded-full bg-gold-light shadow-gold-glow"
        style={{ x: dotX, y: dotY }}
      />
    </motion.div>
  );
}

function CoverArt({ book }: { book: BookData }) {
  if (book.image) {
    return (
      <img src={book.image} alt={book.title} className="size-full object-cover" />
    );
  }

  const gutter = (
    <div
      className="absolute inset-0"
      style={{
        background: "linear-gradient(90deg, rgba(0,0,0,0.5), transparent 9%)",
      }}
    />
  );

  if (book.layout === "bold") {
    return (
      <div
        className="relative size-full overflow-hidden p-9"
        style={{ background: book.cover, color: book.text }}
      >
        <div
          className="absolute -bottom-24 -right-24 size-72 rounded-full border-[14px]"
          style={{ borderColor: book.accent, opacity: 0.22 }}
        />
        <div
          className="absolute -bottom-10 -right-10 size-44 rounded-full border-[10px]"
          style={{ borderColor: book.accent, opacity: 0.35 }}
        />
        {gutter}
        <p className="relative text-sm">{book.author}</p>
        <h3 className="relative mt-20 font-serif text-[3.4rem] font-semibold leading-[0.95]">
          {book.title.split(" ").map((word) => (
            <span key={word} className="block">
              {word}
            </span>
          ))}
        </h3>
        <div
          className="relative mt-6 h-1.5 w-20"
          style={{ background: book.accent }}
        />
        <p className="relative mt-4 text-sm opacity-80">{book.tagline}</p>
      </div>
    );
  }

  if (book.layout === "ornate") {
    return (
      <div
        className="relative size-full overflow-hidden"
        style={{ background: book.cover, color: book.text }}
      >
        {gutter}
        <div
          className="absolute inset-3 border"
          style={{ borderColor: book.accent, opacity: 0.6 }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-between px-8 py-10 text-center">
          <p className="text-sm">{book.author}</p>
          <div className="flex flex-col items-center">
            <div
              className="size-28 rounded-full"
              style={{
                background: `radial-gradient(circle at 40% 35%, ${book.text}, ${book.accent} 60%, transparent 72%)`,
              }}
            />
            <div
              className="mt-3 h-px w-40"
              style={{ background: book.accent }}
            />
            <div
              className="mt-2 h-px w-28"
              style={{ background: book.accent, opacity: 0.6 }}
            />
          </div>
          <div>
            <h3 className="font-serif text-4xl leading-tight">{book.title}</h3>
            <p className="mt-3 font-serif text-sm italic opacity-80">
              {book.tagline}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (book.layout === "minimal") {
    return (
      <div
        className="relative size-full overflow-hidden p-9"
        style={{ background: book.cover, color: book.text }}
      >
        {gutter}
        <div
          className="absolute left-1/2 top-24 size-44 -translate-x-1/2 rounded-full"
          style={{ background: book.accent }}
        />
        <div
          className="absolute left-1/2 top-[7.5rem] size-32 -translate-x-1/2 rounded-full"
          style={{ background: book.cover }}
        />
        <p className="relative text-xs uppercase tracking-[0.3em]">
          {book.author}
        </p>
        <div className="absolute inset-x-9 bottom-10">
          <h3 className="font-serif text-[3.6rem] font-semibold leading-[0.9]">
            {book.title.split(" ").map((word) => (
              <span key={word} className="block">
                {word}
              </span>
            ))}
          </h3>
          <div className="mt-5 h-1 w-14" style={{ background: book.accent }} />
          <p className="mt-3 text-sm opacity-70">{book.tagline}</p>
        </div>
      </div>
    );
  }

  if (book.layout === "stripe") {
    const bands = [0.18, 0.3, 0.45, 0.6];
    return (
      <div
        className="relative size-full overflow-hidden"
        style={{ background: book.cover, color: book.text }}
      >
        <div className="absolute inset-x-0 top-0 flex h-40">
          {bands.map((o, i) => (
            <div
              key={i}
              className="flex-1"
              style={{ background: book.accent, opacity: o }}
            />
          ))}
        </div>
        {gutter}
        <div className="absolute inset-0 flex flex-col justify-end px-8 pb-9">
          <p className="text-xs uppercase tracking-[0.3em] opacity-80">
            {book.author}
          </p>
          <h3 className="mt-4 font-serif text-[2.7rem] font-semibold leading-[0.98]">
            {book.title}
          </h3>
          <div
            className="mt-5 h-px w-full"
            style={{ background: book.accent, opacity: 0.6 }}
          />
          <p className="mt-3 font-serif text-sm italic opacity-80">
            {book.tagline}
          </p>
        </div>
      </div>
    );
  }

  const words = book.title.split(" ");
  const half = Math.ceil(words.length / 2);
  const first = words.slice(0, half).join(" ");
  const second = words.slice(half).join(" ");

  return (
    <div
      className="relative flex size-full flex-col overflow-hidden"
      style={{ color: book.text }}
    >
      <div
        className="flex flex-1 items-end px-8 pb-7"
        style={{ background: book.secondary }}
      >
        <h3 className="font-serif text-[2.6rem] font-semibold leading-none">
          {first}
        </h3>
      </div>
      <div
        className="px-8 py-3 text-sm"
        style={{ background: book.accent, color: "#121212" }}
      >
        {book.author}
      </div>
      <div
        className="flex flex-1 flex-col justify-between px-8 pb-8 pt-7"
        style={{ background: book.cover }}
      >
        <h3 className="font-serif text-[2.6rem] font-semibold leading-none">
          {second}
        </h3>
        <p className="text-sm opacity-80">{book.tagline}</p>
      </div>
      {gutter}
    </div>
  );
}

function Shade({ opacity }: { opacity: MotionValue<number> }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 bg-black"
      style={{ opacity }}
    />
  );
}

type BookItemProps = {
  book: BookData;
  index: number;
  orbit: MotionValue<number>;
  spread: MotionValue<number>;
  sway: MotionValue<number>;
  onSelect: (index: number) => void;
};

function BookItem({ book, index, orbit, spread, sway, onSelect }: BookItemProps) {
  const theta = useTransform(
    orbit,
    (o) => ((index - o) * 2 * Math.PI) / COUNT
  );
  const x = useTransform(
    [theta, spread],
    ([t, s]: number[]) => Math.sin(t) * ORBIT_X * s
  );
  const z = useTransform(theta, (t) => (Math.cos(t) - 1) * ORBIT_Z);
  const rotateY = useTransform(
    [theta, sway],
    ([t, w]: number[]) =>
      -Math.sin(t) * TURN + w * ((Math.cos(t) + 1) / 2)
  );
  const scale = useTransform(
    theta,
    (t) => 0.72 + 0.28 * ((Math.cos(t) + 1) / 2)
  );
  const dim = useTransform(theta, (t) => ((1 - Math.cos(t)) / 2) * 0.5);

  return (
    <motion.div
      onClick={() => onSelect(index)}
      className="absolute cursor-pointer"
      style={{
        left: -BOOK_W / 2,
        top: -BOOK_H / 2,
        width: BOOK_W,
        height: BOOK_H,
        x,
        z,
        rotateY,
        scale,
        transformStyle: "preserve-3d",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: -50,
          top: BOOK_H - (BOOK_D + 110) / 2 - 1,
          width: BOOK_W + 100,
          height: BOOK_D + 110,
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.65), transparent 70%)",
          transform: "rotateX(90deg)",
        }}
      />

      <div
        className="absolute inset-0 overflow-hidden rounded-[2px_6px_6px_2px]"
        style={{
          transform: `translateZ(${BOOK_D / 2}px)`,
          backfaceVisibility: "hidden",
        }}
      >
        <CoverArt book={book} />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%)",
          }}
        />
        <Shade opacity={dim} />
      </div>

      <div
        className="absolute inset-0 rounded-[6px_2px_2px_6px]"
        style={{
          transform: `translateZ(${-BOOK_D / 2}px) rotateY(180deg)`,
          background: book.cover,
          backfaceVisibility: "hidden",
        }}
      />

      <div
        className="absolute flex items-center justify-center overflow-hidden"
        style={{
          width: BOOK_D,
          height: BOOK_H,
          left: (BOOK_W - BOOK_D) / 2,
          top: 0,
          transform: `rotateY(-90deg) translateZ(${BOOK_W / 2}px)`,
          background: book.spine,
          backfaceVisibility: "hidden",
        }}
      >
        <span
          className="whitespace-nowrap font-serif text-sm tracking-[0.25em]"
          style={{ writingMode: "vertical-rl", color: book.text }}
        >
          {book.title}
        </span>
        <Shade opacity={dim} />
      </div>

      <div
        className="absolute"
        style={{
          width: BOOK_D - 6,
          height: BOOK_H - 8,
          left: (BOOK_W - (BOOK_D - 6)) / 2,
          top: 4,
          transform: `rotateY(90deg) translateZ(${BOOK_W / 2 - 3}px)`,
          background: pagesVertical,
          backfaceVisibility: "hidden",
        }}
      />

      <div
        className="absolute"
        style={{
          width: BOOK_W - 6,
          height: BOOK_D - 6,
          left: 3,
          top: (BOOK_H - (BOOK_D - 6)) / 2,
          transform: `rotateX(90deg) translateZ(${BOOK_H / 2 - 4}px)`,
          background: pagesHorizontal,
          backfaceVisibility: "hidden",
        }}
      />

      <div
        className="absolute"
        style={{
          width: BOOK_W - 6,
          height: BOOK_D - 6,
          left: 3,
          top: (BOOK_H - (BOOK_D - 6)) / 2,
          transform: `rotateX(-90deg) translateZ(${BOOK_H / 2 - 4}px)`,
          background: pagesHorizontal,
          backfaceVisibility: "hidden",
        }}
      />
    </motion.div>
  );
}

export function BookOrbit() {
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState(false);
  const target = useMotionValue(0);
  const spread = useMotionValue(1);
  const sway = useMotionValue(0);
  const orbit = useSpring(target, { stiffness: 38, damping: 13, mass: 1.2 });
  const active = ((step % COUNT) + COUNT) % COUNT;
  const playing = !reduce && !hovered;

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const b = Math.min(1.12, Math.max(0.58, w / 780));
      const s = Math.min(
        1,
        Math.max(0.5, (w / b / 2 - EDGE) / (ORBIT_X * 0.95))
      );
      setScale(b);
      spread.set(s);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [spread]);

  useEffect(() => {
    target.set(step);
  }, [step, target]);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setStep((s) => s + 1), AUTO_MS);
    return () => clearTimeout(id);
  }, [step, playing]);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(sway, [-7, 7], {
      duration: 6,
      repeat: Infinity,
      repeatType: "mirror",
      ease: "easeInOut",
    });
    return () => controls.stop();
  }, [sway, reduce]);

  function go(index: number) {
    const diff = (((index - active) % COUNT) + COUNT) % COUNT;
    if (diff === 0) return;
    const delta = diff > COUNT / 2 ? diff - COUNT : diff;
    setStep((s) => s + delta);
  }

  const current = books[active];

  return (
    <div
      ref={frameRef}
      className="relative mx-auto w-full max-w-[920px] outline-none"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") setStep((s) => s + 1);
        if (event.key === "ArrowLeft") setStep((s) => s - 1);
      }}
    >
      <motion.div
        className="relative w-full touch-pan-y"
        style={{ height: STAGE_H * scale }}
        onPanEnd={(_, info) => {
          if (info.offset.x < -50) setStep((s) => s + 1);
          else if (info.offset.x > 50) setStep((s) => s - 1);
        }}
      >
        <div
          className="absolute left-1/2 top-0"
          style={{
            width: STAGE_W,
            height: STAGE_H,
            marginLeft: -STAGE_W / 2,
            transformOrigin: "top center",
            transform: `scale(${scale})`,
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[46%] size-[620px] -translate-x-1/2 -translate-y-1/2"
          >
            {books.map((book, i) => (
              <motion.div
                key={book.slug}
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${book.glow}, transparent 66%)`,
                }}
                initial={false}
                animate={{ opacity: i === active ? 1 : 0 }}
                transition={{ duration: 0.9 }}
              />
            ))}
          </div>

          <Sparkles />

          <div
            className="absolute inset-0"
            style={{ perspective: 1700, perspectiveOrigin: "50% 36%" }}
          >
            <div
              className="absolute"
              style={{
                left: STAGE_W / 2,
                top: STAGE_H / 2 - 24,
                width: 0,
                height: 0,
                transformStyle: "preserve-3d",
                transform: "rotateX(-9deg)",
              }}
            >
              <OrbitRing orbit={orbit} spread={spread} />
              {books.map((book, i) => (
                <BookItem
                  key={book.slug}
                  book={book}
                  index={i}
                  orbit={orbit}
                  spread={spread}
                  sway={sway}
                  onSelect={go}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="mt-2 flex flex-col items-center gap-4 text-center">
        <div className="relative h-24 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="absolute inset-0 flex flex-col items-center"
            >
              <p className="font-serif text-2xl">{current.title}</p>
              <p className="text-sm text-muted-foreground">{current.author}</p>
              <Link
                href={`/books/${current.slug}`}
                className="mt-2 inline-flex items-center gap-1 text-sm text-gold hover:underline"
              >
                View details
                <FiArrowRight />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Previous book"
            onClick={() => setStep((s) => s - 1)}
            className="grid size-9 place-items-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold/10"
          >
            <FiChevronLeft />
          </button>

          <div className="flex items-center gap-2">
            {books.map((book, i) => (
              <button
                key={book.slug}
                type="button"
                aria-label={`Show ${book.title}`}
                aria-current={i === active}
                onClick={() => go(i)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === active
                    ? "w-8 bg-gold"
                    : "w-2 bg-muted-foreground/40 hover:bg-muted-foreground/70"
                )}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Next book"
            onClick={() => setStep((s) => s + 1)}
            className="grid size-9 place-items-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold/10"
          >
            <FiChevronRight />
          </button>
        </div>

        <div className="h-0.5 w-48 overflow-hidden rounded-full bg-muted-foreground/20">
          <motion.div
            key={`${step}-${playing}`}
            className="h-full origin-left bg-gold"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: playing ? 1 : 0 }}
            transition={{
              duration: playing ? AUTO_MS / 1000 : 0,
              ease: "linear",
            }}
          />
        </div>
      </div>
    </div>
  );
}