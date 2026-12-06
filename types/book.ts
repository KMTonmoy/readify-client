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