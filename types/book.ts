export type Book = {
  id: string;
  slug: string;
  title: string;
  author: string;
  price: number;
  oldPrice?: number | null;
  rating: number;
  badge?: string;
  cover?: string;
  accent?: string;
  text?: string;
  image?: string;
  images?: string[];
  stock?: number;
  isActive?: boolean;
};

export type BookDetails = {
  description: string;
  highlights: string[];
  category: { slug: string; label: string };
  language: string;
  firstPublished: number;
  pages?: number;
  publisher?: string;
  isbn?: string;
};
