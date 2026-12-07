import { featuredBooks } from "@/data/books";
import { bookDetails } from "@/data/book-details";
import type { Book, BookDetails } from "@/types/book";

export type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

export type CategoryOption = {
  slug: string;
  label: string;
  count: number;
};

export type BookQuery = {
  q?: string;
  category?: string;
  sort?: SortKey;
};

const SORT_KEYS: SortKey[] = ["featured", "price-asc", "price-desc", "rating"];

export function parseSort(value?: string): SortKey {
  return SORT_KEYS.includes(value as SortKey) ? (value as SortKey) : "featured";
}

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
    (book) => bookDetails[book.slug]?.category.slug === category,
  );
  const rest = others.filter((book) => !same.includes(book));
  return [...same, ...rest].slice(0, limit);
}

export function getCategories(): CategoryOption[] {
  const map = new Map<string, CategoryOption>();

  for (const book of featuredBooks) {
    const category = bookDetails[book.slug]?.category;
    if (!category) continue;

    const existing = map.get(category.slug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(category.slug, { ...category, count: 1 });
    }
  }

  return [...map.values()];
}
export function getSuggestedBooks(excludeSlugs: string[], limit = 4): Book[] {
  return featuredBooks
    .filter((book) => !excludeSlugs.includes(book.slug))
    .slice(0, limit);
}
export function queryBooks({
  q,
  category,
  sort = "featured",
}: BookQuery): Book[] {
  const needle = q?.trim().toLowerCase() ?? "";

  const filtered = featuredBooks.filter((book) => {
    const matchesText =
      !needle ||
      book.title.toLowerCase().includes(needle) ||
      book.author.toLowerCase().includes(needle);

    const matchesCategory =
      !category || bookDetails[book.slug]?.category.slug === category;

    return matchesText && matchesCategory;
  });

  switch (sort) {
    case "price-asc":
      return [...filtered].sort((a, b) => a.price - b.price);
    case "price-desc":
      return [...filtered].sort((a, b) => b.price - a.price);
    case "rating":
      return [...filtered].sort(
        (a, b) => b.rating - a.rating || a.title.localeCompare(b.title),
      );
    default:
      return filtered;
  }
}
