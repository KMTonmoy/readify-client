import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FiCheck,
  FiChevronRight,
  FiGift,
  FiRefreshCw,
  FiTruck,
} from "react-icons/fi";

import { formatPrice } from "@/lib/format";
import {
  getAllSlugs,
  getBookBySlug,
  getBookDetails,
  getRelatedBooks,
} from "@/lib/books";
import { Reveal } from "@/components/Home/Books/reveal";
import { BookShowcase } from "@/components/Home/Books/book-showcase";
import { RatingStars } from "@/components/Home/Books/rating-stars";
import { PurchasePanel } from "@/components/Home/Books/purchase-panel";
import { BookCard } from "@/components/Home/Books/book-card";
import { SectionHeading } from "@/components/Home/section-heading";

type Props = { params: Promise<{ slug: string }> };

type Spec = { label: string; value: string };

const perks = [
  { icon: FiTruck, label: "Fast delivery" },
  { icon: FiGift, label: "Gift-ready packaging" },
  { icon: FiRefreshCw, label: "Easy returns" },
];

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = getBookBySlug(slug);
  if (!book) return { title: "Book not found" };

  return {
    title: book.title,
    description:
      getBookDetails(slug)?.description ?? `${book.title} by ${book.author}`,
  };
}

export default async function BookDetailsPage({ params }: Props) {
  const { slug } = await params;
  const book = getBookBySlug(slug);
  if (!book) notFound();

  const details = getBookDetails(slug);
  const related = getRelatedBooks(slug, 4);
  const discount = book.oldPrice
    ? Math.round((1 - book.price / book.oldPrice) * 100)
    : 0;

  const specs: Spec[] = [];
  if (details) {
    specs.push(
      { label: "Category", value: details.category.label },
      { label: "Language", value: details.language },
      { label: "First published", value: String(details.firstPublished) },
    );
    if (details.pages)
      specs.push({ label: "Pages", value: String(details.pages) });
    if (details.publisher)
      specs.push({ label: "Publisher", value: details.publisher });
    if (details.isbn) specs.push({ label: "ISBN", value: details.isbn });
  }

  return (
    <>
      <section className="section-luxe pb-12 pt-10 lg:pb-20 lg:pt-14">
        <div className="container-luxe">
          <nav
            aria-label="Breadcrumb"
            className="mb-10 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-gold">
              Home
            </Link>
            <FiChevronRight className="size-3.5" />
            <Link href="/books" className="transition-colors hover:text-gold">
              Books
            </Link>
            <FiChevronRight className="size-3.5" />
            <span className="text-foreground">{book.title}</span>
          </nav>

          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <BookShowcase book={book} />
            </Reveal>

            <Reveal delay={0.1}>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  {book.badge && (
                    <span className="rounded-full bg-gold px-3 py-1 text-xs font-semibold uppercase tracking-wider text-background">
                      {book.badge}
                    </span>
                  )}
                  {details && (
                    <Link
                      href={`/categories/${details.category.slug}`}
                      className="text-sm text-gold hover:underline"
                    >
                      {details.category.label}
                    </Link>
                  )}
                </div>

                <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl">
                  {book.title}
                </h1>
                <p className="mt-2 text-lg text-muted-foreground">
                  by {book.author}
                </p>

                <RatingStars rating={book.rating} className="mt-4" />

                <div className="mt-6 flex flex-wrap items-baseline gap-3">
                  <span className="font-serif text-4xl">
                    {formatPrice(book.price)}
                  </span>
                  {book.oldPrice && (
                    <span className="text-lg text-muted-foreground line-through">
                      {formatPrice(book.oldPrice)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="rounded-full bg-gold/15 px-3 py-1 text-sm font-medium text-gold">
                      Save {discount}%
                    </span>
                  )}
                </div>

                {details && (
                  <>
                    <p className="mt-6 max-w-xl leading-relaxed text-muted-foreground">
                      {details.description}
                    </p>
                    <ul className="mt-6 space-y-3">
                      {details.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-3">
                          <FiCheck className="mt-1 size-4 shrink-0 text-gold" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="mt-8">
                  <PurchasePanel book={book} />
                </div>

                <ul className="mt-8 grid gap-px overflow-hidden rounded-xl border border-gold/20 bg-gold/20 sm:grid-cols-3">
                  {perks.map(({ icon: Icon, label }) => (
                    <li
                      key={label}
                      className="flex items-center gap-3 bg-card px-4 py-4 text-sm"
                    >
                      <Icon className="size-5 shrink-0 text-gold" />
                      {label}
                    </li>
                  ))}
                </ul>

                {specs.length > 0 && (
                  <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-gold/20 bg-gold/20 text-sm sm:grid-cols-3">
                    {specs.map((spec) => (
                      <div key={spec.label} className="bg-card p-4">
                        <dt className="text-muted-foreground">{spec.label}</dt>
                        <dd className="mt-1 font-medium">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-luxe bg-secondary/40">
          <div className="container-luxe">
            <Reveal>
              <SectionHeading
                eyebrow="Keep reading"
                title="You may also like"
                href="/books"
                linkLabel="Browse all books"
              />
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, i) => (
                <Reveal key={item.id} delay={(i % 4) * 0.08}>
                  <BookCard book={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
