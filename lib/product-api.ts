import { auth } from "@/lib/firebase";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";

export type NewProduct = {
  title: string;
  author: string;
  description: string;
  highlights: string[];
  category: { slug: string; label: string };
  language: string;
  firstPublished?: number;
  pages?: number;
  publisher?: string;
  isbn?: string;
  price: number;
  oldPrice?: number | null;
  stock: number;
  rating: number;
  badge: string;
  cover?: string;
  accent?: string;
  text?: string;
  images: string[];
  isActive: boolean;
};

export type CreatedProduct = {
  id: string;
  slug: string;
  title: string;
};

export type ProductErrorDetail = {
  path: string;
  message: string;
};

export class ProductApiError extends Error {
  status: number;
  details: ProductErrorDetail[];

  constructor(
    message: string,
    status: number,
    details: ProductErrorDetail[] = [],
  ) {
    super(message);
    this.name = "ProductApiError";
    this.status = status;
    this.details = details;
  }
}

export async function createProduct(input: NewProduct): Promise<CreatedProduct> {
  if (!API_URL) {
    throw new ProductApiError("API URL is not configured.", 0);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new ProductApiError("You are not signed in.", 401);
  }

  const token = await user.getIdToken();

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new ProductApiError(
      "Could not reach the server. Check that it is running.",
      0,
    );
  }

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ProductApiError(
      typeof json.message === "string" ? json.message : "Request failed.",
      response.status,
      Array.isArray(json.details) ? json.details : [],
    );
  }

  return json.data.product as CreatedProduct;
}