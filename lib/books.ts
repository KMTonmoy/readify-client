import { featuredBooks } from "@/data/books";
import { bookDetails } from "@/data/book-details";
import type { Book, BookDetails } from "@/types/book";

export function getAllSlugs(): string[] {
  return featuredBooks.map((book) => book.slug);
}

export function getBookBySlug(slug: string): Book | undefined {
  return featuredBooks.find((book) => book.slug === slug);
}

export function getBookDetails(slug: string): BookDetails | undefined {
  return bookDetails[slug];
}

export function getRelatedBooks(slug: string, limit = 4): Book[] {
  const category = bookDetails[slug]?.category.slug;
  const others = featuredBooks.filter((book) => book.slug !== slug);
  const same = others.filter(
    (book) => bookDetails[book.slug]?.category.slug === category
  );
  const rest = others.filter((book) => !same.includes(book));
  return [...same, ...rest].slice(0, limit);
}