import type { Metadata } from "next";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FiArrowRight,
  FiBook,
  FiBookOpen,
  FiHeart,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";

import { getCategories, queryBooks } from "@/lib/books";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BookCover } from "@/components/Home/Books/book-cover";
import { Reveal } from "@/components/Home/Books/reveal";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Explore our collection by category, from fiction and self help to business and money.",
};

type CategoryMeta = {
  icon: IconType;
  tagline: string;
  description: string;
};

const meta: Record<string, CategoryMeta> = {
  fiction: {
    icon: FiBookOpen,
    tagline: "Stories that stay with you",
    description:
      "Timeless tales and fables that carry you somewhere new, written to be read slowly and returned to often.",
  },
  "self-help": {
    icon: FiHeart,
    tagline: "Small ideas, lasting change",
    description:
      "Practical guides for better habits, calmer focus and a more intentional life, chosen for clarity over hype.",
  },
  business: {
    icon: FiTrendingUp,
    tagline: "The thinking behind wealth",
    description:
      "Money, mindset and decision making from voices that shaped how people build and keep their wealth.",
  },
};

const fallbackMeta: CategoryMeta = {
  icon: FiBook,
  tagline: "Carefully chosen reading",
  description: "A hand-picked selection of titles for curious readers.",
};

const fan = [
  "z-10 -translate-x-24 -rotate-[9deg] group-hover:-translate-x-32 group-hover:-rotate-[13deg]",
  "z-20 group-hover:-translate-y-4",
  "z-10 translate-x-24 rotate-[9deg] group-hover:translate-x-32 group-hover:rotate-[13deg]",
];

function slotsFor(count: number) {
  if (count === 1) return [1];
  if (count === 2) return [0, 2];
  return [0, 1, 2];
}

export default function CategoriesPage() {
  const categories = getCategories();
  const allBooks = queryBooks({});
  const averageRating =
    allBooks.reduce((sum, book) => sum + book.rating, 0) /
    Math.max(allBooks.length, 1);

  const stats = [
    { value: String(categories.length), label: "Collections" },
    { value: String(allBooks.length), label: "Hand-picked titles" },
    { value: averageRating.toFixed(1), label: "Average rating" },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-gold/15">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 80% at 50% 0%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 70%)",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap font-serif text-[9rem] leading-none text-gold/[0.06] sm:text-[14rem] lg:text-[18rem]"
        >
          Shelves
        </span>

        <div className="container-luxe py-20 text-center lg:py-28">
          <Reveal>
            <p className="flex items-center justify-center gap-3 text-sm font-medium text-gold">
              <span aria-hidden className="h-px w-10 bg-gold" />
              The collections
              <span aria-hidden className="h-px w-10 bg-gold" />
            </p>
            <h1 className="mx-auto mt-6 max-w-3xl">
              Find your next read, <span className="text-gold-gradient">shelf by shelf</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
              Every collection is curated by hand and delivered in gift-ready
              packaging. Pick a shelf and start exploring.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <dl className="mx-auto mt-14 grid max-w-2xl grid-cols-3 divide-x divide-gold/20 border-y border-gold/20 py-6">
              {stats.map((stat) => (
                <div key={stat.label} className="px-3">
                  <dt className="order-2 mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:text-xs">
                    {stat.label}
                  </dt>
                  <dd className="font-serif text-3xl text-gold sm:text-4xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="section-luxe">
        <div className="container-luxe space-y-8 lg:space-y-12">
          {categories.map((category, i) => {
            const { icon: Icon, tagline, description } =
              meta[category.slug] ?? fallbackMeta;
            const books = queryBooks({
              category: category.slug,
              sort: "rating",
            });
            const covers = books.slice(0, 3);
            const slots = slotsFor(covers.length);
            const top = books[0];
            const flipped = i % 2 === 1;
            const href = `/books?category=${category.slug}`;

            return (
              <Reveal key={category.slug}>
                <article className="card-luxe group grid overflow-hidden rounded-3xl shadow-card transition-shadow duration-500 hover:shadow-card-hover lg:grid-cols-2">
                  <div
                    className={cn(
                      "relative min-h-[22rem] overflow-hidden lg:min-h-[30rem]",
                      flipped && "lg:order-2"
                    )}
                    style={{
                      background:
                        "radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 70%)",
                    }}
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -left-4 -top-8 select-none font-serif text-[11rem] leading-none text-gold/10 transition-colors duration-700 group-hover:text-gold/20 lg:text-[15rem]"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <span className="absolute right-6 top-6 z-30 grid size-12 place-items-center rounded-full border border-gold/40 bg-background/70 text-gold backdrop-blur transition-colors duration-500 group-hover:bg-gold group-hover:text-background">
                      <Icon className="size-5" />
                    </span>

                    <div
                      aria-hidden
                      className="absolute inset-x-1/4 bottom-14 h-6 rounded-full bg-black/40 blur-2xl dark:bg-black/60"
                    />

                    <div className="absolute inset-x-0 bottom-16 h-56 sm:h-64">
                      {covers.map((book, index) => (
                        <div
                          key={book.id}
                          aria-hidden
                          className={`absolute bottom-0 left-1/2 -ml-[4.5rem] aspect-[2/3] w-36 overflow-hidden rounded-[2px_6px_6px_2px] shadow-book transition-transform duration-700 ease-out sm:-ml-20 sm:w-40 ${fan[slots[index]]}`}
                        >
                          <BookCover book={book} />
                          <span className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className={cn(
                      "flex flex-col justify-center p-8 sm:p-10 lg:p-14",
                      flipped && "lg:order-1"
                    )}
                  >
                    <p className="flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-gold">
                      <span aria-hidden className="h-px w-8 bg-gold" />
                      Collection {String(i + 1).padStart(2, "0")}
                    </p>

                    <h2 className="mt-5 text-4xl sm:text-5xl">
                      {category.label}
                    </h2>
                    <p className="mt-2 font-serif text-lg italic text-gold">
                      {tagline}
                    </p>
                    <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
                      {description}
                    </p>

                    <dl className="mt-8 grid max-w-md grid-cols-2 divide-x divide-gold/20 border-y border-gold/20 py-4">
                      <div className="pr-4">
                        <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                          In collection
                        </dt>
                        <dd className="mt-1 font-serif text-2xl">
                          {category.count}{" "}
                          <span className="font-sans text-sm text-muted-foreground">
                            {category.count === 1 ? "title" : "titles"}
                          </span>
                        </dd>
                      </div>
                      <div className="pl-4">
                        <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                          Top rated
                        </dt>
                        <dd className="mt-1 flex items-center gap-1.5 font-serif text-2xl">
                          <FiStar className="size-4 fill-current text-gold" />
                          {top ? top.rating.toFixed(1) : "-"}
                        </dd>
                      </div>
                    </dl>

                    <ul className="mt-6 max-w-md divide-y divide-gold/15">
                      {books.slice(0, 3).map((book) => (
                        <li key={book.id}>
                          <Link
                            href={`/books/${book.slug}`}
                            className="group/row flex items-center justify-between gap-4 py-3 text-sm"
                          >
                            <span className="min-w-0">
                              <span className="block truncate font-serif text-base transition-colors group-hover/row:text-gold">
                                {book.title}
                              </span>
                              <span className="block truncate text-xs text-muted-foreground">
                                {book.author}
                              </span>
                            </span>
                            <span className="flex shrink-0 items-center gap-2 text-gold">
                              {formatPrice(book.price)}
                              <FiArrowRight className="size-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover/row:translate-x-0 group-hover/row:opacity-100" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-8">
                      <Link href={href} className="btn-gold">
                        Explore {category.label}
                        <FiArrowRight />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="pb-20 lg:pb-32">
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
                Not sure where to start?
              </p>
              <h2 className="mx-auto mt-4 max-w-2xl">
                Browse the whole collection in one place.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
                Search by title or author, sort by price or rating, and find
                something worth giving or keeping.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <Link href="/books" className="btn-gold">
                  Browse all books
                  <FiArrowRight />
                </Link>
                <Link href="/" className="btn-outline">
                  Back to home
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}