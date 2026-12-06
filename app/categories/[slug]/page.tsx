import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { IconType } from "react-icons";
import {
  FiArrowRight,
  FiBookOpen,
  FiChevronRight,
  FiCompass,
  FiCpu,
  FiFeather,
  FiHeart,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";

import { getCategories, queryBooks } from "@/lib/books";
import { formatPrice } from "@/lib/format";
import { BookCard } from "@/components/Home/Books/book-card";
import { BookCover } from "@/components/Home/Books/book-cover";
import { Reveal } from "@/components/Home/Books/reveal";
import { SectionHeading } from "@/components/Home/section-heading";

type Props = { params: Promise<{ slug: string }> };

type CategoryInfo = {
  label: string;
  icon: IconType;
  tagline: string;
  description: string;
};

const catalog: Record<string, CategoryInfo> = {
  fiction: {
    label: "Fiction",
    icon: FiBookOpen,
    tagline: "Stories that stay with you",
    description:
      "Timeless tales and fables that carry you somewhere new, written to be read slowly and returned to often.",
  },
  "self-help": {
    label: "Self Help",
    icon: FiHeart,
    tagline: "Small ideas, lasting change",
    description:
      "Practical guides for better habits, calmer focus and a more intentional life, chosen for clarity over hype.",
  },
  business: {
    label: "Business & Money",
    icon: FiTrendingUp,
    tagline: "The thinking behind wealth",
    description:
      "Money, mindset and decision making from voices that shaped how people build and keep their wealth.",
  },
  poetry: {
    label: "Poetry",
    icon: FiFeather,
    tagline: "Quiet words, loud feelings",
    description:
      "Verse for slow evenings and open windows, chosen for language that rewards a second reading.",
  },
  technology: {
    label: "Technology",
    icon: FiCpu,
    tagline: "Ideas that shape tomorrow",
    description:
      "Clear, curious writing on the tools and thinking behind the modern world.",
  },
  adventure: {
    label: "Adventure",
    icon: FiCompass,
    tagline: "Journeys worth taking",
    description:
      "Daring quests and far-off places for readers who like their pages to move.",
  },
};

const fan = [
  "z-10 -translate-x-24 -rotate-[9deg]",
  "z-20 -translate-y-4",
  "z-10 translate-x-24 rotate-[9deg]",
];

function slotsFor(count: number) {
  if (count === 1) return [1];
  if (count === 2) return [0, 2];
  return [0, 1, 2];
}

export function generateStaticParams() {
  const slugs = new Set([
    ...Object.keys(catalog),
    ...getCategories().map((category) => category.slug),
  ]);
  return [...slugs].map((slug) => ({ slug }));
}

function resolve(slug: string) {
  const real = getCategories().find((category) => category.slug === slug);
  const info = catalog[slug];
  if (!real && !info) return null;
  return {
    slug,
    label: real?.label ?? info.label,
    icon: info?.icon ?? FiBookOpen,
    tagline: info?.tagline ?? "Carefully chosen reading",
    description:
      info?.description ??
      "A hand-picked selection of titles for curious readers.",
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = resolve(slug);
  if (!category) return { title: "Category not found" };

  return {
    title: category.label,
    description: `${category.tagline}. ${category.description}`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = resolve(slug);
  if (!category) notFound();

  const Icon = category.icon;
  const books = queryBooks({ category: slug, sort: "rating" });
  const covers = books.slice(0, 3);
  const slots = slotsFor(covers.length);
  const top = books[0];
  const lowest = books.length
    ? Math.min(...books.map((book) => book.price))
    : null;

  const others = Object.entries(catalog)
    .filter(([key]) => key !== slug)
    .map(([key, info]) => ({
      slug: key,
      label: info.label,
      icon: info.icon,
      count: queryBooks({ category: key }).length,
    }));

  const stats = [
    {
      value: String(books.length),
      label: books.length === 1 ? "Title" : "Titles",
    },
    { value: top ? top.rating.toFixed(1) : "-", label: "Top rating" },
    {
      value: lowest !== null ? formatPrice(lowest) : "-",
      label: "Starting at",
    },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-gold/15">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 80% at 80% 20%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 70%)",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 -left-4 -z-10 select-none whitespace-nowrap font-serif text-[8rem] leading-none text-gold/[0.06] sm:text-[13rem] lg:text-[17rem]"
        >
          {category.label.split(" ")[0]}
        </span>

        <div className="container-luxe py-10 lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-gold">
              Home
            </Link>
            <FiChevronRight className="size-3.5" />
            <Link
              href="/categories"
              className="transition-colors hover:text-gold"
            >
              Categories
            </Link>
            <FiChevronRight className="size-3.5" />
            <span className="text-foreground">{category.label}</span>
          </nav>

          <div className="grid items-center gap-12 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
            <Reveal>
              <div>
                <span className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold">
                  <Icon className="size-6" />
                </span>

                <p className="mt-6 flex items-center gap-3 text-sm font-medium text-gold">
                  <span aria-hidden className="h-px w-10 bg-gold" />
                  Collection
                </p>

                <h1 className="mt-4">{category.label}</h1>
                <p className="mt-3 font-serif text-xl italic text-gold">
                  {category.tagline}
                </p>
                <p className="mt-5 max-w-lg leading-relaxed text-muted-foreground">
                  {category.description}
                </p>

                <dl className="mt-10 grid max-w-md grid-cols-3 divide-x divide-gold/20 border-y border-gold/20 py-5">
                  {stats.map((stat) => (
                    <div key={stat.label} className="px-4 first:pl-0">
                      <dd className="font-serif text-3xl text-gold">
                        {stat.value}
                      </dd>
                      <dt className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                        {stat.label}
                      </dt>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div
                className="relative mx-auto h-[24rem] w-full max-w-xl overflow-hidden rounded-3xl border border-gold/20"
                style={{
                  background:
                    "radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 70%)",
                }}
              >
                {covers.length > 0 ? (
                  <>
                    <div
                      aria-hidden
                      className="absolute inset-x-1/4 bottom-12 h-6 rounded-full bg-black/40 blur-2xl dark:bg-black/60"
                    />
                    <div className="absolute inset-x-0 bottom-14 h-60">
                      {covers.map((book, index) => (
                        <div
                          key={book.id}
                          aria-hidden
                          className={`absolute bottom-0 left-1/2 -ml-[4.5rem] aspect-[2/3] w-36 overflow-hidden rounded-[2px_6px_6px_2px] shadow-book sm:-ml-20 sm:w-40 ${fan[slots[index]]}`}
                        >
                          <BookCover book={book} />
                          <span className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="grid size-full place-items-center">
                    <Icon className="size-24 text-gold/30" />
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-luxe">
        <div className="container-luxe">
          {books.length > 0 ? (
            <>
              <Reveal>
                <SectionHeading
                  eyebrow={category.label}
                  title={`All ${books.length === 1 ? "title" : "titles"} in this collection`}
                  description="Ranked by reader rating, with the best loved at the top."
                  href={`/books?category=${slug}`}
                  linkLabel="Filter in catalog"
                />
              </Reveal>

              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {books.map((book, i) => (
                  <Reveal key={book.id} delay={(i % 4) * 0.08}>
                    <BookCard book={book} />
                  </Reveal>
                ))}
              </div>

              {top && (
                <Reveal>
                  <div className="card-luxe mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl p-8 sm:flex-row sm:items-center">
                    <div>
                      <p className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-gold">
                        <FiStar className="size-3.5 fill-current" />
                        Reader favourite
                      </p>
                      <h3 className="mt-3 text-2xl">{top.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        by {top.author}, rated {top.rating.toFixed(1)} out of 5
                      </p>
                    </div>
                    <Link
                      href={`/books/${top.slug}`}
                      className="btn-outline shrink-0"
                    >
                      View book
                      <FiArrowRight />
                    </Link>
                  </div>
                </Reveal>
              )}
            </>
          ) : (
            <Reveal>
              <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-gold/30 px-6 py-16 text-center">
                <span className="grid size-16 place-items-center rounded-full border border-gold/40 text-gold">
                  <Icon className="size-7" />
                </span>
                <h2 className="mt-6 text-3xl">This shelf is being curated</h2>
                <p className="mt-3 max-w-sm text-muted-foreground">
                  We are choosing the first titles for {category.label}. In the
                  meantime, explore the rest of the collection.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <Link href="/books" className="btn-gold">
                    Browse all books
                    <FiArrowRight />
                  </Link>
                  <Link href="/categories" className="btn-outline">
                    All categories
                  </Link>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section-luxe bg-secondary/40">
        <div className="container-luxe">
          <Reveal>
            <SectionHeading
              eyebrow="Keep browsing"
              title="Explore other shelves"
              href="/categories"
              linkLabel="All categories"
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {others.map(({ slug: key, label, icon: OtherIcon, count }, i) => (
              <Reveal key={key} delay={i * 0.06}>
                <Link
                  href={`/categories/${key}`}
                  className="card-luxe group flex h-full flex-col items-center rounded-2xl px-4 py-8 text-center"
                >
                  <span className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold transition-colors duration-500 group-hover:bg-gold group-hover:text-background">
                    <OtherIcon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-lg">{label}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {count} {count === 1 ? "title" : "titles"}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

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
                The perfect gift is already on our shelf.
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
