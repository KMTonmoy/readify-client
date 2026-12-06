import { featuredBooks } from "@/data/books";
import { Reveal } from "./reveal";
import { BookCard } from "./book-card";
import { SectionHeading } from "../section-heading";

export function FeaturedBooks() {
  return (
    <section className="section-luxe bg-secondary/40">
      <div className="container-luxe">
        <Reveal>
          <SectionHeading
            eyebrow="Handpicked"
            title="Featured books"
            href="/books"
            linkLabel="Browse all books"
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredBooks.map((book, i) => (
            <Reveal key={book.id} delay={(i % 4) * 0.08}>
              <BookCard book={book} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
