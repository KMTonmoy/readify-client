export type Book = {
  id: string;
  slug: string;
  title: string;
  author: string;
  price: number;
  oldPrice?: number;
  rating: number;
  badge?: string;
  cover: string;
  accent: string;
  text: string;
  image?: string;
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
