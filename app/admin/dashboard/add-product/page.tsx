"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { FormEvent, InputHTMLAttributes, ReactNode } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheck,
  FiPlus,
  FiX,
} from "react-icons/fi";
import { Reveal } from "@/components/Home/Books/reveal";
import { createProduct, ProductApiError } from "@/lib/product-api";
import type { NewProduct } from "@/lib/product-api";

type FormState = {
  title: string;
  author: string;
  description: string;
  categoryLabel: string;
  language: string;
  firstPublished: string;
  pages: string;
  publisher: string;
  isbn: string;
  price: string;
  oldPrice: string;
  stock: string;
  rating: string;
  badge: string;
  image: string;
  cover: string;
  accent: string;
  text: string;
  isActive: boolean;
};

const initial: FormState = {
  title: "",
  author: "",
  description: "",
  categoryLabel: "",
  language: "English",
  firstPublished: "",
  pages: "",
  publisher: "",
  isbn: "",
  price: "",
  oldPrice: "",
  stock: "",
  rating: "0",
  badge: "",
  image: "",
  cover: "linear-gradient(145deg, #1f3a3d, #0f2124)",
  accent: "#f2b84b",
  text: "#f6f1e7",
  isActive: true,
};

const categories = [
  "Fiction",
  "Self Help",
  "Business & Money",
  "Poetry",
  "Technology",
  "Adventure",
];

const badges = ["", "New", "Sale", "Bestseller"];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const inputClass =
  "h-12 w-full rounded-xl border border-gold/30 bg-background/60 px-4 text-[15px] text-foreground outline-none transition-colors duration-300 placeholder:text-muted-foreground/70 hover:border-gold/60 focus:border-gold";

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  htmlFor: string;
};

function Field({ label, error, hint, children, htmlFor }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground"
      >
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-xs text-destructive"
        >
          <FiAlertCircle className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function TextInput({
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <input
      {...props}
      aria-invalid={Boolean(error)}
      className={`${inputClass} ${error ? "!border-destructive" : ""}`}
    />
  );
}

export default function AddProductPage() {
  const uid = useId();
  const [form, setForm] = useState<FormState>(initial);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [highlightDraft, setHighlightDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<{
    title: string;
    slug: string;
  } | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const { [key]: _removed, ...rest } = current;
      return rest;
    });
  }

  function addHighlight() {
    const value = highlightDraft.trim();
    if (!value || highlights.length >= 8) return;
    if (highlights.some((item) => item.toLowerCase() === value.toLowerCase())) {
      return;
    }
    setHighlights((current) => [...current, value]);
    setHighlightDraft("");
  }

  function validate() {
    const next: Record<string, string> = {};
    const price = Number(form.price);
    const oldPrice = Number(form.oldPrice);
    const stock = Number(form.stock);
    const rating = Number(form.rating);

    if (!form.title.trim()) next.title = "Enter a title.";
    if (!form.author.trim()) next.author = "Enter an author.";
    if (!form.categoryLabel.trim()) next.categoryLabel = "Choose a category.";
    if (form.price === "" || Number.isNaN(price) || price < 0) {
      next.price = "Enter a valid price.";
    }
    if (form.oldPrice !== "") {
      if (Number.isNaN(oldPrice) || oldPrice <= price) {
        next.oldPrice = "Old price must be higher than the price.";
      }
    }
    if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
      next.stock = "Enter a whole number, 0 or more.";
    }
    if (Number.isNaN(rating) || rating < 0 || rating > 5) {
      next.rating = "Rating must be between 0 and 5.";
    }
    if (form.firstPublished !== "") {
      const year = Number(form.firstPublished);
      if (!Number.isInteger(year) || year < 1000 || year > 2100) {
        next.firstPublished = "Enter a valid year.";
      }
    }
    if (form.pages !== "") {
      const pages = Number(form.pages);
      if (!Number.isInteger(pages) || pages < 1) {
        next.pages = "Enter a valid page count.";
      }
    }
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const next = validate();
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;

    const label = form.categoryLabel.trim();

    const payload: NewProduct = {
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim(),
      highlights,
      category: { slug: slugify(label), label },
      language: form.language.trim() || "English",
      price: Number(form.price),
      stock: Number(form.stock),
      rating: Number(form.rating),
      badge: form.badge,
      cover: form.cover.trim(),
      accent: form.accent.trim(),
      text: form.text.trim(),
      image: form.image.trim(),
      isActive: form.isActive,
      ...(form.oldPrice !== "" && { oldPrice: Number(form.oldPrice) }),
      ...(form.firstPublished !== "" && {
        firstPublished: Number(form.firstPublished),
      }),
      ...(form.pages !== "" && { pages: Number(form.pages) }),
      ...(form.publisher.trim() && { publisher: form.publisher.trim() }),
      ...(form.isbn.trim() && { isbn: form.isbn.trim() }),
    };

    setSaving(true);
    try {
      const product = await createProduct(payload);
      setCreated({ title: product.title, slug: product.slug });
    } catch (error) {
      if (error instanceof ProductApiError) {
        const fieldErrors: Record<string, string> = {};
        error.details.forEach((detail) => {
          const key = detail.path.split(".")[0];
          if (key && !fieldErrors[key]) fieldErrors[key] = detail.message;
        });
        setErrors(fieldErrors);
        setFormError(error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setForm(initial);
    setHighlights([]);
    setHighlightDraft("");
    setErrors({});
    setFormError("");
    setCreated(null);
  }

  if (created) {
    return (
      <Reveal>
        <div className="card-luxe mx-auto flex max-w-xl flex-col items-center rounded-3xl px-6 py-16 text-center">
          <span className="grid size-16 place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold shadow-gold-glow">
            <FiCheck className="size-7" />
          </span>
          <h1 className="mt-6 text-3xl">Product created</h1>
          <p className="mt-2 text-muted-foreground">
            {created.title} has been added to the catalog.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button type="button" onClick={reset} className="btn-gold">
              <FiPlus />
              Add another
            </button>
            <Link href="/admin/dashboard" className="btn-outline">
              Back to dashboard
            </Link>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <div className="space-y-8">
      <Reveal>
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-gold"
          >
            <FiArrowLeft className="size-4" />
            Dashboard
          </Link>
          <p className="mt-6 flex items-center gap-3 text-sm font-medium text-gold">
            <span aria-hidden className="h-px w-10 bg-gold" />
            Catalog
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl">Add product</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Fill in the book details. Stock controls how many copies a customer
            can add to their cart.
          </p>
        </div>
      </Reveal>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Reveal>
          <section className="card-luxe space-y-5 rounded-2xl p-6 sm:p-8">
            <h2 className="text-2xl">Basics</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Title"
                htmlFor={`${uid}-title`}
                error={errors.title}
              >
                <TextInput
                  id={`${uid}-title`}
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Atomic Habits"
                  error={errors.title}
                />
              </Field>

              <Field
                label="Author"
                htmlFor={`${uid}-author`}
                error={errors.author}
              >
                <TextInput
                  id={`${uid}-author`}
                  value={form.author}
                  onChange={(e) => set("author", e.target.value)}
                  placeholder="James Clear"
                  error={errors.author}
                />
              </Field>
            </div>

            <Field
              label="Category"
              htmlFor={`${uid}-category`}
              error={errors.categoryLabel}
              hint="Pick one or type a new category."
            >
              <TextInput
                id={`${uid}-category`}
                list={`${uid}-categories`}
                value={form.categoryLabel}
                onChange={(e) => set("categoryLabel", e.target.value)}
                placeholder="Self Help"
                error={errors.categoryLabel}
              />
              <datalist id={`${uid}-categories`}>
                {categories.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </Field>

            <Field label="Description" htmlFor={`${uid}-description`}>
              <textarea
                id={`${uid}-description`}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={5}
                maxLength={3000}
                placeholder="A short description of the book"
                className={`${inputClass} h-auto resize-y py-3 leading-relaxed`}
              />
            </Field>

            <div>
              <label
                htmlFor={`${uid}-highlight`}
                className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground"
              >
                Highlights
              </label>
              <div className="flex gap-2">
                <input
                  id={`${uid}-highlight`}
                  value={highlightDraft}
                  onChange={(e) => setHighlightDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHighlight();
                    }
                  }}
                  placeholder="Add a highlight and press Enter"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addHighlight}
                  disabled={!highlightDraft.trim() || highlights.length >= 8}
                  className="btn-outline shrink-0 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
              {highlights.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 rounded-full border border-gold/30 py-1.5 pl-4 pr-2 text-sm"
                    >
                      {item}
                      <button
                        type="button"
                        aria-label={`Remove ${item}`}
                        onClick={() =>
                          setHighlights((current) =>
                            current.filter((value) => value !== item),
                          )
                        }
                        className="grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-gold hover:text-background"
                      >
                        <FiX className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="card-luxe space-y-5 rounded-2xl p-6 sm:p-8">
            <h2 className="text-2xl">Pricing and stock</h2>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Field
                label="Price"
                htmlFor={`${uid}-price`}
                error={errors.price}
              >
                <TextInput
                  id={`${uid}-price`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                  placeholder="18"
                  error={errors.price}
                />
              </Field>

              <Field
                label="Old price"
                htmlFor={`${uid}-old`}
                error={errors.oldPrice}
                hint="Optional, shows a discount."
              >
                <TextInput
                  id={`${uid}-old`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={form.oldPrice}
                  onChange={(e) => set("oldPrice", e.target.value)}
                  placeholder="22"
                  error={errors.oldPrice}
                />
              </Field>

              <Field
                label="Stock"
                htmlFor={`${uid}-stock`}
                error={errors.stock}
              >
                <TextInput
                  id={`${uid}-stock`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step="1"
                  value={form.stock}
                  onChange={(e) => set("stock", e.target.value)}
                  placeholder="25"
                  error={errors.stock}
                />
              </Field>

              <Field
                label="Rating"
                htmlFor={`${uid}-rating`}
                error={errors.rating}
              >
                <TextInput
                  id={`${uid}-rating`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={5}
                  step="0.1"
                  value={form.rating}
                  onChange={(e) => set("rating", e.target.value)}
                  error={errors.rating}
                />
              </Field>
            </div>

            <Field label="Badge" htmlFor={`${uid}-badge`}>
              <select
                id={`${uid}-badge`}
                value={form.badge}
                onChange={(e) => set("badge", e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                {badges.map((item) => (
                  <option key={item || "none"} value={item} className="bg-card">
                    {item || "None"}
                  </option>
                ))}
              </select>
            </Field>
          </section>
        </Reveal>

        <Reveal>
          <section className="card-luxe space-y-5 rounded-2xl p-6 sm:p-8">
            <h2 className="text-2xl">Details</h2>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Language" htmlFor={`${uid}-language`}>
                <TextInput
                  id={`${uid}-language`}
                  value={form.language}
                  onChange={(e) => set("language", e.target.value)}
                />
              </Field>

              <Field
                label="First published"
                htmlFor={`${uid}-year`}
                error={errors.firstPublished}
              >
                <TextInput
                  id={`${uid}-year`}
                  type="number"
                  inputMode="numeric"
                  value={form.firstPublished}
                  onChange={(e) => set("firstPublished", e.target.value)}
                  placeholder="2018"
                  error={errors.firstPublished}
                />
              </Field>

              <Field
                label="Pages"
                htmlFor={`${uid}-pages`}
                error={errors.pages}
              >
                <TextInput
                  id={`${uid}-pages`}
                  type="number"
                  inputMode="numeric"
                  value={form.pages}
                  onChange={(e) => set("pages", e.target.value)}
                  placeholder="320"
                  error={errors.pages}
                />
              </Field>

              <Field label="Publisher" htmlFor={`${uid}-publisher`}>
                <TextInput
                  id={`${uid}-publisher`}
                  value={form.publisher}
                  onChange={(e) => set("publisher", e.target.value)}
                />
              </Field>

              <Field label="ISBN" htmlFor={`${uid}-isbn`}>
                <TextInput
                  id={`${uid}-isbn`}
                  value={form.isbn}
                  onChange={(e) => set("isbn", e.target.value)}
                />
              </Field>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="card-luxe space-y-5 rounded-2xl p-6 sm:p-8">
            <h2 className="text-2xl">Cover</h2>

            <Field
              label="Image path"
              htmlFor={`${uid}-image`}
              hint="Optional. A file in public/books, like /books/atomic-habits.jpg. Leave empty to use the designed cover."
            >
              <TextInput
                id={`${uid}-image`}
                value={form.image}
                onChange={(e) => set("image", e.target.value)}
                placeholder="/books/atomic-habits.jpg"
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Cover gradient" htmlFor={`${uid}-cover`}>
                <TextInput
                  id={`${uid}-cover`}
                  value={form.cover}
                  onChange={(e) => set("cover", e.target.value)}
                />
              </Field>
              <Field label="Accent color" htmlFor={`${uid}-accent`}>
                <TextInput
                  id={`${uid}-accent`}
                  value={form.accent}
                  onChange={(e) => set("accent", e.target.value)}
                />
              </Field>
              <Field label="Text color" htmlFor={`${uid}-text`}>
                <TextInput
                  id={`${uid}-text`}
                  value={form.text}
                  onChange={(e) => set("text", e.target.value)}
                />
              </Field>
            </div>

            <div
              className="relative flex h-40 flex-col justify-between overflow-hidden rounded-xl border border-gold/20 p-5"
              style={{ background: form.cover, color: form.text }}
            >
              <p className="text-xs uppercase tracking-[0.2em] opacity-80">
                {form.author || "Author"}
              </p>
              <div>
                <p className="font-serif text-2xl font-semibold leading-tight">
                  {form.title || "Book title"}
                </p>
                <div
                  className="mt-3 h-1 w-10"
                  style={{ background: form.accent }}
                />
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="card-luxe flex flex-col gap-6 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => set("isActive", e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="grid size-5 shrink-0 place-items-center rounded border border-gold/50 text-transparent transition-colors duration-300 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-background peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
              >
                <FiCheck className="size-3.5" />
              </span>
              Visible in the store
            </label>

            <div className="flex flex-col gap-3 sm:items-end">
              {formError && (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  <FiAlertCircle className="size-4 shrink-0" />
                  {formError}
                </p>
              )}
              <div className="flex gap-3">
                <Link href="/admin/dashboard" className="btn-outline">
                  Cancel
                </Link>
                <button type="submit" disabled={saving} className="btn-gold">
                  {saving ? (
                    <>
                      <span
                        aria-hidden
                        className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                      />
                      Saving
                    </>
                  ) : (
                    <>
                      <FiPlus />
                      Create product
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </Reveal>
      </form>
    </div>
  );
}
