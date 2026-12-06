import Link from "next/link";
import { FiSearch } from "react-icons/fi";
 
import { getCategories, parseSort, queryBooks } from "@/lib/books";
import { Reveal } from "./reveal";
import { BookCard } from "./book-card";
import { CatalogFilters } from "@/components/Home/Books/catalog-filters";

type SearchParams = Record<string, string | string[] | undefined>;

type CatalogProps = {
  searchParams: Promise<SearchParams>;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function Catalog({ searchParams }: CatalogProps) {
  const params = await searchParams;
  const q = first(params.q)?.trim() ?? "";
  const category = first(params.category) ?? "";
  const sort = parseSort(first(params.sort));

  const books = queryBooks({ q, category, sort });
  const categories = getCategories();

  return (
    <>
      <CatalogFilters categories={categories} total={books.length} />

      {books.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((book, i) => (
            <Reveal key={book.id} delay={(i % 4) * 0.08}>
              <BookCard book={book} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center rounded-2xl border border-dashed border-gold/30 px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold">
            <FiSearch className="size-6" />
          </span>
          <h3 className="mt-5 text-2xl">No books found</h3>
          <p className="mt-2 max-w-sm text-muted-foreground">
            Try a different title or author, or clear your filters to see the
            whole collection.
          </p>
          <Link href="/books" className="btn-outline mt-6">
            Clear filters
          </Link>
        </div>
      )}
    </>
  );
}