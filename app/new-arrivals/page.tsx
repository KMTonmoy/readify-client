import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowRight, FiCheck } from "react-icons/fi";

import { getBookDetails, queryBooks } from "@/lib/books";
import { formatPrice } from "@/lib/format";
import { BookCard } from "@/components/Home/Books/book-card";
import { BookCover } from "@/components/Home/Books/book-cover";
import { BookShowcase } from "@/components/Home/Books/book-showcase";
import { RatingStars } from "@/components/Home/Books/rating-stars";
import { Reveal } from "@/components/Home/Books/reveal";
import { SectionHeading } from "@/components/Home/section-heading";

export const metadata: Metadata = {
  title: "New arrivals",
  description:
    "The latest titles to land on our shelves, hand-picked and delivered in gift-ready packaging.",
};

export default function NewArrivalsPage() {
  const books = queryBooks({ sort: "rating" });
  const tagged = books.filter((book) => book.badge === "New");
  const fresh = tagged.length > 0 ? tagged : books.slice(0, 2);
  const freshIds = new Set(fresh.map((book) => book.id));
  const rest = books.filter((book) => !freshIds.has(book.id));

  const spotlight = fresh[0];
  const spotlightDetails = spotlight
    ? getBookDetails(spotlight.slug)
    : undefined;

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
          className="pointer-events-none absolute -bottom-8 -left-4 -z-10 select-none whitespace-nowrap font-serif text-[8rem] leading-none text-gold/[0.06] sm:text-[13rem] lg:text-[17rem]"
        >
          Just in
        </span>

        <div className="container-luxe grid items-center gap-12 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <Reveal>
            <div>
              <p className="flex items-center gap-3 text-sm font-medium text-gold">
                <span aria-hidden className="h-px w-10 bg-gold" />
                Just landed
              </p>

              <h1 className="mt-6">
                New on the <span className="text-gold-gradient">shelves</span>
              </h1>

              <p className="mt-6 max-w-lg text-muted-foreground">
                Fresh titles, chosen by hand and wrapped like gifts. Be the
                first to read what just arrived.
              </p>

              {spotlight && (
                <div className="mt-10 max-w-lg border-y border-gold/20 py-6">
                  <p className="text-xs uppercase tracking-[0.28em] text-gold">
                    Spotlight
                  </p>
                  <h2 className="mt-3 text-3xl sm:text-4xl">
                    {spotlight.title}
                  </h2>
                  <p className="mt-1 text-muted-foreground">
                    by {spotlight.author}
                  </p>

                  {spotlightDetails && (
                    <ul className="mt-5 space-y-2.5">
                      {spotlightDetails.highlights.slice(0, 3).map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm"
                        >
                          <FiCheck className="mt-0.5 size-4 shrink-0 text-gold" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <Link
                      href={`/books/${spotlight.slug}`}
                      className="btn-gold"
                    >
                      View book
                      <FiArrowRight />
                    </Link>
                    <span className="font-serif text-2xl text-gold">
                      {formatPrice(spotlight.price)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          {spotlight && (
            <Reveal delay={0.12}>
              <div className="relative">
                <span className="absolute left-6 top-6 z-10 rounded-full bg-gold px-3 py-1 text-xs font-semibold uppercase tracking-wider text-background">
                  New
                </span>
                <BookShowcase book={spotlight} />
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section-luxe">
        <div className="container-luxe">
          <Reveal>
            <SectionHeading
              eyebrow="Fresh arrivals"
              title="Hot off the press"
              description="The newest additions to the collection, each one ready to ship."
              href="/books"
              linkLabel="Browse all books"
            />
          </Reveal>

          <div className="mt-14 space-y-6 lg:space-y-8">
            {fresh.map((book, i) => {
              const details = getBookDetails(book.slug);
              return (
                <Reveal key={book.id}>
                  <article className="card-luxe group grid items-center gap-8 overflow-hidden rounded-3xl p-6 shadow-card transition-shadow duration-500 hover:shadow-card-hover sm:grid-cols-[auto_1fr] sm:p-8 lg:grid-cols-[auto_1fr_auto] lg:gap-12 lg:p-10">
                    <Link
                      href={`/books/${book.slug}`}
                      aria-label={`View ${book.title}`}
                      className="relative mx-auto block w-36 [perspective:900px] sm:w-44"
                    >
                      <div
                        aria-hidden
                        className="absolute inset-x-3 -bottom-3 h-4 rounded-full bg-black/40 blur-xl dark:bg-black/60"
                      />
                      <div className="relative aspect-[2/3] overflow-hidden rounded-[2px_6px_6px_2px] shadow-book transition-transform duration-500 ease-out group-hover:[transform:rotateY(-12deg)_translateY(-6px)]">
                        <BookCover book={book} />
                        <span className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 via-white/10 to-transparent" />
                      </div>
                    </Link>

                    <div className="min-w-0">
                      <p className="flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-gold">
                        <span aria-hidden className="h-px w-8 bg-gold" />
                        Arrival {String(i + 1).padStart(2, "0")}
                        {details && (
                          <span className="text-muted-foreground">
                            {details.category.label}
                          </span>
                        )}
                      </p>

                      <Link href={`/books/${book.slug}`}>
                        <h3 className="mt-4 text-3xl transition-colors duration-300 group-hover:text-gold sm:text-4xl">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="mt-1 text-muted-foreground">
                        by {book.author}
                      </p>

                      <RatingStars rating={book.rating} className="mt-4" />

                      {details && (
                        <p className="mt-5 line-clamp-2 max-w-xl leading-relaxed text-muted-foreground">
                          {details.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-row items-center justify-between gap-6 border-t border-gold/20 pt-6 sm:col-span-2 lg:col-span-1 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                      <p className="font-serif text-4xl">
                        {formatPrice(book.price)}
                      </p>
                      <Link
                        href={`/books/${book.slug}`}
                        className="btn-outline"
                      >
                        View details
                        <FiArrowRight />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {rest.length > 0 && (
        <section className="section-luxe bg-secondary/40">
          <div className="container-luxe">
            <Reveal>
              <SectionHeading
                eyebrow="Keep exploring"
                title="Reader favourites"
                description="Not new, but never out of style. The titles our readers come back to."
                href="/books"
                linkLabel="See the full collection"
              />
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {rest.slice(0, 4).map((book, i) => (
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
                Stay in the loop
              </p>
              <h2 className="mx-auto mt-4 max-w-2xl">
                Never miss a new arrival.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
                Explore every collection, or give a story as a gift. We will
                wrap it and deliver it for you.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <Link href="/books" className="btn-gold">
                  Browse all books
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
    </>
  );
}
