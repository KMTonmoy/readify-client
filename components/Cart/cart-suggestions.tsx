"use client";
 
import { getSuggestedBooks } from "@/lib/books";
import { SectionHeading } from "../Home/section-heading";
import { Reveal } from "../Home/Books/reveal";
import { BookCard } from "../Home/Books/book-card";
import { useCart } from "../../app/providers/cart-provider";

type CartSuggestionsProps = {
  eyebrow: string;
  title: string;
};

export function CartSuggestions({ eyebrow, title }: CartSuggestionsProps) {
  const { lines } = useCart();
  const books = getSuggestedBooks(
    lines.map((line) => line.book.slug),
    4
  );

  if (books.length === 0) return null;

  return (
    <section className="section-luxe bg-secondary/40">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            href="/books"
            linkLabel="Browse all books"
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book, i) => (
            <Reveal key={book.id} delay={(i % 4) * 0.08}>
              <BookCard book={book} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}