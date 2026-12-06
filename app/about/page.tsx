import type { Metadata } from "next";
import Link from "next/link";
import {
  FiArrowRight,
  FiGift,
  FiPackage,
  FiRefreshCw,
  FiShield,
  FiShoppingBag,
  FiTruck,
} from "react-icons/fi";

import { getCategories, queryBooks } from "@/lib/books";
import { BookCard } from "@/components/Home/Books/book-card";
import { BookCover } from "@/components/Home/Books/book-cover";
import { Reveal } from "@/components/Home/Books/reveal";
import { SectionHeading } from "@/components/Home/section-heading";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Readify is a small bookshop of carefully chosen titles, wrapped like gifts and delivered to your door.",
};

const values = [
  {
    icon: FiGift,
    title: "Gift-ready packaging",
    text: "Every order arrives wrapped and ready to give, with room for a personal note.",
  },
  {
    icon: FiTruck,
    title: "Fast, tracked delivery",
    text: "Follow your parcel from our shelf to your door.",
  },
  {
    icon: FiRefreshCw,
    title: "Easy returns",
    text: "Changed your mind? Return your book within 7 days.",
  },
  {
    icon: FiShield,
    title: "Secure checkout",
    text: "Your payment details stay protected from start to finish.",
  },
];

const steps = [
  {
    icon: FiShoppingBag,
    title: "Choose",
    text: "Browse hand-picked shelves and pick a story worth giving or keeping.",
  },
  {
    icon: FiPackage,
    title: "Wrap",
    text: "Add a personal note and we wrap your book with care.",
  },
  {
    icon: FiTruck,
    title: "Deliver",
    text: "We ship it to your door, or straight to the person you are gifting.",
  },
];

const fan = [
  "z-10 -translate-x-28 -rotate-[9deg]",
  "z-20 -translate-y-3",
  "z-10 translate-x-28 rotate-[9deg]",
];

export default function AboutPage() {
  const categories = getCategories();
  const books = queryBooks({ sort: "rating" });
  const average =
    books.reduce((sum, book) => sum + book.rating, 0) /
    Math.max(books.length, 1);
  const hero = books.slice(0, 3);
  const picks = books.slice(0, 4);

  const stats = [
    { value: String(books.length), label: "Hand-picked titles" },
    { value: String(categories.length), label: "Collections" },
    { value: average.toFixed(1), label: "Average rating" },
    { value: "7 days", label: "Easy returns" },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-gold/15">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 80% at 20% 10%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 70%)",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 -right-4 -z-10 select-none whitespace-nowrap font-serif text-[8rem] leading-none text-gold/[0.06] sm:text-[13rem] lg:text-[17rem]"
        >
          Readify
        </span>

        <div className="container-luxe grid items-center gap-14 py-16 lg:grid-cols-2 lg:gap-16 lg:py-28">
          <Reveal>
            <div>
              <p className="flex items-center gap-3 text-sm font-medium text-gold">
                <span aria-hidden className="h-px w-10 bg-gold" />
                Our story
              </p>

              <h1 className="mt-6">
                Books worth <span className="text-gold-gradient">giving</span>,
                and keeping
              </h1>

              <p className="mt-6 max-w-lg text-muted-foreground">
                Readify is a bookshop built around a simple idea: a good book is
                the best gift there is. We choose every title by hand, wrap it
                with care and deliver it to your door.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/books" className="btn-gold">
                  Browse the collection
                  <FiArrowRight />
                </Link>
                <Link href="/categories" className="btn-outline">
                  Shop by category
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div
              className="relative mx-auto h-[26rem] w-full max-w-xl overflow-hidden rounded-3xl border border-gold/20"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 70%)",
              }}
            >
              <div
                aria-hidden
                className="absolute inset-x-1/4 bottom-12 h-6 rounded-full bg-black/40 blur-2xl dark:bg-black/60"
              />
              <div className="absolute inset-x-0 bottom-14 h-64">
                {hero.map((book, index) => (
                  <div
                    key={book.id}
                    aria-hidden
                    className={`absolute bottom-0 left-1/2 -ml-[4.5rem] aspect-[2/3] w-36 overflow-hidden rounded-[2px_6px_6px_2px] shadow-book sm:-ml-20 sm:w-40 ${fan[index]}`}
                  >
                    <BookCover book={book} />
                    <span className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-gold/15">
        <div className="container-luxe">
          <Reveal>
            <dl className="grid grid-cols-2 divide-gold/20 py-10 sm:grid-cols-4 sm:divide-x">
              {stats.map((stat) => (
                <div key={stat.label} className="px-4 py-4 text-center">
                  <dd className="font-serif text-4xl text-gold">
                    {stat.value}
                  </dd>
                  <dt className="mt-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:text-xs">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="section-luxe">
        <div className="container-luxe grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <Reveal>
            <SectionHeading
              eyebrow="Why Readify"
              title="Fewer books, chosen better"
            />
          </Reveal>

          <Reveal delay={0.1}>
            <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
              <p className="first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-6xl first-letter:leading-[0.85] first-letter:text-gold">
                We believe a shelf should be curated, not crowded. Instead of
                thousands of titles, we keep a focused collection of books that
                readers return to again and again, from timeless fiction to
                practical guides on habits, focus and money.
              </p>
              <p>
                Every book is packed like a present, because that is how a book
                should arrive. Whether it is for you or for someone you care
                about, we want opening the parcel to feel like part of the
                story.
              </p>
              <blockquote className="border-l-2 border-gold pl-6 font-serif text-2xl italic leading-snug text-foreground">
                A good book is a gift that keeps giving.
              </blockquote>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-luxe bg-secondary/40">
        <div className="container-luxe">
          <Reveal>
            <SectionHeading
              eyebrow="Our promise"
              title="What you can expect"
              align="center"
              className="mx-auto"
            />
          </Reveal>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <div className="card-luxe group flex h-full flex-col rounded-2xl p-8">
                  <span className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold transition-colors duration-500 group-hover:bg-gold group-hover:text-background">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-6 text-xl">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-luxe">
        <div className="container-luxe">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title="From our shelf to your door"
            />
          </Reveal>

          <div className="relative mt-14 grid gap-6 md:grid-cols-3">
            <span
              aria-hidden
              className="absolute inset-x-[16%] top-12 hidden h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent md:block"
            />
            {steps.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="relative flex h-full flex-col items-center text-center">
                  <span className="relative z-10 grid size-24 place-items-center rounded-full border border-gold/40 bg-background text-gold shadow-gold-glow">
                    <Icon className="size-8" />
                  </span>
                  <p className="mt-6 text-xs uppercase tracking-[0.28em] text-gold">
                    Step {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 text-2xl">{title}</h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {picks.length > 0 && (
        <section className="section-luxe bg-secondary/40">
          <div className="container-luxe">
            <Reveal>
              <SectionHeading
                eyebrow="Start here"
                title="Our readers' favourites"
                href="/books"
                linkLabel="Browse all books"
              />
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {picks.map((book, i) => (
                <Reveal key={book.id} delay={(i % 4) * 0.08}>
                  <BookCard book={book} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-20 lg:py-32">
        <div className="container-luxe">
          <Reveal>
            <div
              className="relative isolate overflow-hidden rounded-3xl border border-gold/30 px-6 py-16 text-center md:px-16 md:py-20"
              style={{
                background:
                  "radial-gradient(70% 90% at 50% 0%, color-mix(in srgb, var(--gold) 22%, transparent), transparent 70%), var(--card)",
              }}
            >
              <p className="text-xs uppercase tracking-[0.3em] text-gold">
                Give a story
              </p>
              <h2 className="mx-auto mt-4 max-w-2xl">
                Ready to find your next favourite book?
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
                Pick a book, add a personal note, and we will wrap it and
                deliver it for you.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <Link href="/books" className="btn-gold">
                  Start shopping
                  <FiArrowRight />
                </Link>
                <Link href="/new-arrivals" className="btn-outline">
                  See new arrivals
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
