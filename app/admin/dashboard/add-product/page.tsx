"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { FormEvent, InputHTMLAttributes, ReactNode } from "react";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiEdit2,
  FiImage,
  FiMinus,
  FiPlus,
  FiTag,
  FiX,
} from "react-icons/fi";
import { Reveal } from "@/components/Home/Books/reveal";
import { ImageUploader } from "@/components/admin/image-uploader";
import { useImageUpload } from "@/hooks/use-image-upload";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { formatPrice } from "@/lib/format";
import { createProduct, ProductApiError } from "@/lib/product-api";
import type { NewProduct } from "@/lib/product-api";
import { cn } from "@/lib/utils";

type FormState = {
  title: string;
  author: string;
  description: string;
  categoryLabel: string;
  price: string;
  oldPrice: string;
  stock: string;
  badge: string;
  language: string;
  firstPublished: string;
  pages: string;
  publisher: string;
  isbn: string;
  rating: string;
  isActive: boolean;
};

const initial: FormState = {
  title: "",
  author: "",
  description: "",
  categoryLabel: "",
  price: "",
  oldPrice: "",
  stock: "",
  badge: "",
  language: "English",
  firstPublished: "",
  pages: "",
  publisher: "",
  isbn: "",
  rating: "0",
  isActive: true,
};

const steps = [
  { title: "Photos", hint: "Add pictures" },
  { title: "Basics", hint: "Tell us about the book" },
  { title: "Price", hint: "Price and stock" },
  { title: "Review", hint: "Check and publish" },
];

const stepOfField: Record<string, number> = {
  images: 0,
  title: 1,
  author: 1,
  categoryLabel: 1,
  category: 1,
  firstPublished: 1,
  pages: 1,
  rating: 1,
  price: 2,
  oldPrice: 2,
  stock: 2,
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
const discountSteps = [10, 20, 30, 50];
const stockPresets = [10, 25, 50, 100];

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

const chipClass = (active: boolean) =>
  cn(
    "rounded-full border px-4 py-2 text-sm transition-colors duration-300",
    active
      ? "border-gold bg-gold text-background"
      : "border-gold/30 text-muted-foreground hover:border-gold hover:text-gold",
  );

type FieldProps = {
  name?: string;
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

function Field({ name, label, htmlFor, error, hint, children }: FieldProps) {
  return (
    <div data-field={name}>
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
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <input
      {...props}
      aria-invalid={Boolean(error)}
      className={cn(inputClass, error && "!border-destructive", className)}
    />
  );
}

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
};

function Switch({ checked, onChange, label, description }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-gold/25 px-4 py-3.5 text-left transition-colors duration-300 hover:border-gold/60"
    >
      <span>
        <span className="block text-sm">{label}</span>
        {description && (
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300",
          checked ? "border-gold bg-gold" : "border-gold/40 bg-transparent",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full transition-all duration-300",
            checked ? "left-[1.4rem] bg-background" : "left-0.5 bg-gold/60",
          )}
        />
      </span>
    </button>
  );
}

type StepperProps = {
  current: number;
  reached: number;
  onSelect: (index: number) => void;
};

function Stepper({ current, reached, onSelect }: StepperProps) {
  return (
    <nav aria-label="Progress">
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const done = index < current;
          const active = index === current;
          const clickable = index <= reached;
          return (
            <li
              key={step.title}
              className={cn(
                "flex items-center",
                index < steps.length - 1 && "flex-1",
              )}
            >
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onSelect(index)}
                aria-current={active ? "step" : undefined}
                className="group flex items-center gap-3 text-left disabled:cursor-not-allowed"
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full border text-sm font-medium transition-all duration-300",
                    active &&
                      "border-gold bg-gold text-background shadow-gold-glow",
                    done && "border-gold bg-gold/15 text-gold",
                    !active && !done && "border-gold/30 text-muted-foreground",
                  )}
                >
                  {done ? <FiCheck className="size-4" /> : index + 1}
                </span>
                <span className="hidden sm:block">
                  <span
                    className={cn(
                      "block text-sm",
                      active ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {step.title}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {step.hint}
                  </span>
                </span>
              </button>
              {index < steps.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "mx-3 h-px flex-1 transition-colors duration-500 sm:mx-4",
                    done ? "bg-gold" : "bg-gold/20",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function AddProductPage() {
  const uid = useId();
  const topRef = useRef<HTMLDivElement>(null);
  const upload = useImageUpload();
  const [form, setForm] = useState<FormState>(initial);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [discountOn, setDiscountOn] = useState(false);
  const [customCategory, setCustomCategory] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [highlightDraft, setHighlightDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<{ title: string } | null>(null);

  const price = Number(form.price);
  const oldPrice = Number(form.oldPrice);
  const stock = Number(form.stock);
  const priceValid = form.price !== "" && !Number.isNaN(price) && price > 0;
  const oldValid =
    discountOn &&
    form.oldPrice !== "" &&
    !Number.isNaN(oldPrice) &&
    oldPrice > price;
  const percent =
    oldValid && priceValid ? Math.round((1 - price / oldPrice) * 100) : 0;
  const liveOldError =
    discountOn && form.oldPrice !== "" && priceValid && !(oldPrice > price)
      ? "Original price must be higher than the selling price."
      : undefined;

  const stockText =
    form.stock === "" || Number.isNaN(stock)
      ? null
      : stock === 0
        ? "Out of stock"
        : stock <= 5
          ? `Only ${stock} left`
          : `${stock} in stock`;

  function clearError(key: string) {
    setErrors((current) => {
      if (!current[key]) return current;
      const { [key]: _removed, ...rest } = current;
      return rest;
    });
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    clearError(key);
    if (key === "price") clearError("oldPrice");
  }

  function toggleDiscount(on: boolean) {
    setDiscountOn(on);
    clearError("oldPrice");
    setForm((current) =>
      on
        ? { ...current, badge: current.badge === "" ? "Sale" : current.badge }
        : {
            ...current,
            oldPrice: "",
            badge: current.badge === "Sale" ? "" : current.badge,
          },
    );
  }

  function applyPercent(value: number) {
    if (!priceValid) return;
    set(
      "oldPrice",
      String(Math.round((price / (1 - value / 100)) * 100) / 100),
    );
  }

  function stepStock(delta: number) {
    const base = Number.isInteger(stock) && stock >= 0 ? stock : 0;
    set("stock", String(Math.max(0, base + delta)));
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

  function validateStep(index: number) {
    const next: Record<string, string> = {};

    if (index === 0 && upload.count < 1) {
      next.images = "Upload at least 1 photo to continue.";
    }

    if (index === 1) {
      if (!form.title.trim()) next.title = "Enter the book title.";
      if (!form.author.trim()) next.author = "Enter the author.";
      if (!form.categoryLabel.trim()) next.categoryLabel = "Choose a category.";
      const rating = Number(form.rating);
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
    }

    if (index === 2) {
      if (!priceValid) next.price = "Enter a price above 0.";
      if (discountOn) {
        if (form.oldPrice === "") {
          next.oldPrice = "Enter the original price, or turn the discount off.";
        } else if (!(oldPrice > price)) {
          next.oldPrice =
            "Original price must be higher than the selling price.";
        }
      }
      if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
        next.stock = "Enter a whole number, 0 or more.";
      }
    }

    return next;
  }

  function scrollTop() {
    window.requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function goTo(index: number) {
    setFormError("");
    setStep(index);
    setReached((current) => Math.max(current, index));
    scrollTop();
  }

  function goNext() {
    const found = validateStep(step);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      if (step === 1 && (found.rating || found.firstPublished || found.pages)) {
        setMoreOpen(true);
      }
      return;
    }
    goTo(step + 1);
  }

  function goBack() {
    goTo(Math.max(0, step - 1));
  }

  async function publish() {
    if (saving) return;

    if (upload.isUploading) {
      setFormError("Please wait for the photos to finish uploading.");
      return;
    }

    const all: Record<string, string> = {};
    for (let index = 0; index < 3; index += 1) {
      Object.assign(all, validateStep(index));
    }

    if (Object.keys(all).length > 0) {
      setErrors(all);
      const first = Math.min(
        ...Object.keys(all).map((key) => stepOfField[key] ?? 0),
      );
      setFormError(
        "Some details need your attention. We took you to the first one.",
      );
      goTo(first);
      return;
    }

    setErrors({});
    setFormError("");

    const label = form.categoryLabel.trim();

    const payload: NewProduct = {
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim(),
      highlights,
      category: { slug: slugify(label), label },
      language: form.language.trim() || "English",
      price,
      stock,
      rating: Number(form.rating),
      badge: form.badge,
      images: upload.urls,
      isActive: form.isActive,
      ...(discountOn && { oldPrice }),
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
      setCreated({ title: product.title });
    } catch (error) {
      if (error instanceof ProductApiError) {
        const fieldErrors: Record<string, string> = {};
        error.details.forEach((detail) => {
          const key = detail.path.split(".")[0];
          const mapped = key === "category" ? "categoryLabel" : key;
          if (mapped && !fieldErrors[mapped])
            fieldErrors[mapped] = detail.message;
        });
        setErrors(fieldErrors);
        setFormError(error.message);
        const keys = Object.keys(fieldErrors);
        if (keys.length > 0) {
          goTo(Math.min(...keys.map((key) => stepOfField[key] ?? 3)));
        }
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < steps.length - 1) goNext();
    else void publish();
  }

  function reset() {
    setForm(initial);
    setStep(0);
    setReached(0);
    setDiscountOn(false);
    setCustomCategory(false);
    setMoreOpen(false);
    setHighlights([]);
    setHighlightDraft("");
    upload.reset();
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
          <h1 className="mt-6 text-3xl">Product published</h1>
          <p className="mt-2 text-muted-foreground">
            {created.title} is now in your catalog.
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

  const cover = upload.urls[0];
  const isLast = step === steps.length - 1;

  const summary = [
    { label: "Title", value: form.title.trim() || "-", step: 1 },
    { label: "Author", value: form.author.trim() || "-", step: 1 },
    { label: "Category", value: form.categoryLabel.trim() || "-", step: 1 },
    {
      label: "Price",
      value: priceValid
        ? oldValid
          ? `${formatPrice(price)} (was ${formatPrice(oldPrice)})`
          : formatPrice(price)
        : "-",
      step: 2,
    },
    { label: "Stock", value: stockText ?? "-", step: 2 },
    {
      label: "Photos",
      value: `${upload.count} uploaded`,
      step: 0,
    },
  ];

  return (
    <div ref={topRef} className="scroll-mt-40 space-y-8">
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
          <h1 className="mt-4 text-4xl sm:text-5xl">Add a book</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            Four quick steps. You can go back at any time, and nothing is saved
            until you publish.
          </p>
        </div>
      </Reveal>

      {!isCloudinaryConfigured && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <FiAlertCircle className="size-4 shrink-0" />
          Cloudinary is not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
          and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local, then restart.
        </p>
      )}

      <Reveal>
        <div className="card-luxe rounded-2xl px-5 py-5 sm:px-8">
          <Stepper current={step} reached={reached} onSelect={goTo} />
        </div>
      </Reveal>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <section
          key={step}
          className="card-luxe animate-fade-in space-y-6 rounded-2xl p-6 sm:p-8"
        >
          {step === 0 && (
            <>
              <div data-field="images">
                <h2 className="text-2xl">Add photos of the book</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  The first photo becomes the cover. You can add up to 4.
                </p>
              </div>
              <ImageUploader upload={upload} error={errors.images} />
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <h2 className="text-2xl">Tell us about the book</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Only title, author and category are required.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  name="title"
                  label="Title"
                  htmlFor={`${uid}-title`}
                  error={errors.title}
                >
                  <TextInput
                    id={`${uid}-title`}
                    value={form.title}
                    onChange={(e) => set("title", e.target.value)}
                    placeholder="Atomic Habits"
                    autoFocus
                    error={errors.title}
                  />
                </Field>

                <Field
                  name="author"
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

              <div data-field="categoryLabel">
                <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Category
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((item) => {
                    const active =
                      !customCategory && form.categoryLabel === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setCustomCategory(false);
                          set("categoryLabel", item);
                        }}
                        className={chipClass(active)}
                      >
                        {item}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    aria-pressed={customCategory}
                    onClick={() => {
                      setCustomCategory(true);
                      set("categoryLabel", "");
                    }}
                    className={cn(
                      chipClass(customCategory),
                      "inline-flex items-center gap-1.5",
                    )}
                  >
                    <FiPlus className="size-3.5" />
                    New category
                  </button>
                </div>

                {customCategory && (
                  <div className="mt-3">
                    <TextInput
                      aria-label="New category name"
                      autoFocus
                      value={form.categoryLabel}
                      onChange={(e) => set("categoryLabel", e.target.value)}
                      placeholder="Biography"
                      error={errors.categoryLabel}
                    />
                  </div>
                )}

                {errors.categoryLabel && !customCategory && (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs text-destructive"
                  >
                    <FiAlertCircle className="size-3.5 shrink-0" />
                    {errors.categoryLabel}
                  </p>
                )}
              </div>

              <Field label="Description" htmlFor={`${uid}-description`}>
                <textarea
                  id={`${uid}-description`}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={4}
                  maxLength={3000}
                  placeholder="A short description of the book"
                  className={cn(
                    inputClass,
                    "h-auto resize-y py-3 leading-relaxed",
                  )}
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
                    placeholder="Type a highlight, press Enter to add"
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

              <div className="rounded-xl border border-gold/20">
                <button
                  type="button"
                  onClick={() => setMoreOpen((value) => !value)}
                  aria-expanded={moreOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span>
                    <span className="block text-sm">Extra details</span>
                    <span className="block text-xs text-muted-foreground">
                      Optional: language, year, pages, publisher, ISBN, rating
                    </span>
                  </span>
                  <FiChevronDown
                    className={cn(
                      "size-5 shrink-0 text-gold transition-transform duration-300",
                      moreOpen && "rotate-180",
                    )}
                  />
                </button>

                {moreOpen && (
                  <div className="grid gap-5 border-t border-gold/15 p-5 sm:grid-cols-2 lg:grid-cols-3">
                    <Field label="Language" htmlFor={`${uid}-language`}>
                      <TextInput
                        id={`${uid}-language`}
                        value={form.language}
                        onChange={(e) => set("language", e.target.value)}
                      />
                    </Field>

                    <Field
                      name="firstPublished"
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
                      name="pages"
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

                    <Field
                      name="rating"
                      label="Rating (0 to 5)"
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
                )}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h2 className="text-2xl">Set the price and stock</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Just a price is enough. Add a discount only if you want one.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  name="price"
                  label="Selling price"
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
                    autoFocus
                    error={errors.price}
                  />
                </Field>

                <Field
                  name="stock"
                  label="Copies in stock"
                  htmlFor={`${uid}-stock`}
                  error={errors.stock}
                >
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Decrease stock"
                      onClick={() => stepStock(-1)}
                      className="grid size-12 shrink-0 place-items-center rounded-xl border border-gold/30 text-gold transition-colors hover:bg-gold/10"
                    >
                      <FiMinus />
                    </button>
                    <TextInput
                      id={`${uid}-stock`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step="1"
                      value={form.stock}
                      onChange={(e) => set("stock", e.target.value)}
                      placeholder="25"
                      className="text-center"
                      error={errors.stock}
                    />
                    <button
                      type="button"
                      aria-label="Increase stock"
                      onClick={() => stepStock(1)}
                      className="grid size-12 shrink-0 place-items-center rounded-xl border border-gold/30 text-gold transition-colors hover:bg-gold/10"
                    >
                      <FiPlus />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {stockPresets.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => set("stock", String(value))}
                        className="rounded-full border border-gold/25 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-gold hover:text-gold"
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>

              <Switch
                checked={discountOn}
                onChange={toggleDiscount}
                label="Offer a discount"
                description="Shows the original price crossed out next to the selling price."
              />

              {discountOn && (
                <div
                  data-field="oldPrice"
                  className="space-y-4 rounded-xl border border-gold/20 bg-gold/5 p-5"
                >
                  <Field
                    label="Original price"
                    htmlFor={`${uid}-old`}
                    error={errors.oldPrice || liveOldError}
                    hint="The higher price customers see crossed out."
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
                      error={errors.oldPrice || liveOldError}
                    />
                  </Field>

                  <div>
                    <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Or pick a discount
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {discountSteps.map((value) => (
                        <button
                          key={value}
                          type="button"
                          disabled={!priceValid}
                          onClick={() => applyPercent(value)}
                          className="rounded-full border border-gold/30 px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {value}% off
                        </button>
                      ))}
                      {percent > 0 && (
                        <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 text-sm font-medium text-gold">
                          <FiTag className="size-3.5" />
                          Save {percent}%
                        </span>
                      )}
                    </div>
                    {!priceValid && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Enter the selling price first to use these.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Badge
                </p>
                <div className="flex flex-wrap gap-2">
                  {badges.map((item) => (
                    <button
                      key={item || "none"}
                      type="button"
                      aria-pressed={form.badge === item}
                      onClick={() => set("badge", item)}
                      className={chipClass(form.badge === item)}
                    >
                      {item || "None"}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h2 className="text-2xl">Review and publish</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  This is how your book will look in the store.
                </p>
              </div>

              <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
                <div className="mx-auto w-full max-w-[14rem]">
                  <div
                    className="rounded-2xl border border-gold/20 px-6 pb-5 pt-6"
                    style={{
                      background:
                        "radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 72%)",
                    }}
                  >
                    <div className="relative mx-auto aspect-[2/3] w-full overflow-hidden rounded-[2px_6px_6px_2px] border border-gold/20 bg-background/60 shadow-book">
                      {cover ? (
                        <img
                          src={cover}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="grid size-full place-items-center text-muted-foreground">
                          <FiImage className="size-6" />
                        </div>
                      )}
                      {form.badge && (
                        <span className="absolute left-0 top-3 rounded-r-full bg-gold py-0.5 pl-3 pr-2.5 text-[10px] font-semibold uppercase tracking-wider text-background">
                          {form.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-1">
                    <p className="truncate text-xs text-muted-foreground">
                      {form.author || "Author"}
                    </p>
                    <p className="line-clamp-2 font-serif text-xl leading-snug">
                      {form.title || "Book title"}
                    </p>
                    <div className="flex flex-wrap items-baseline gap-2 pt-1">
                      <span className="font-serif text-2xl">
                        {priceValid ? formatPrice(price) : "-"}
                      </span>
                      {oldValid && (
                        <span className="text-sm text-muted-foreground line-through">
                          {formatPrice(oldPrice)}
                        </span>
                      )}
                      {percent > 0 && (
                        <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-medium text-gold">
                          Save {percent}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <ul className="divide-y divide-gold/15 rounded-xl border border-gold/20">
                    {summary.map((row) => (
                      <li
                        key={row.label}
                        className="flex items-center justify-between gap-4 px-5 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                            {row.label}
                          </p>
                          <p
                            className={cn(
                              "mt-0.5 truncate text-sm",
                              row.value === "-" && "text-destructive",
                            )}
                          >
                            {row.value}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => goTo(row.step)}
                          aria-label={`Edit ${row.label}`}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/30 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-gold hover:text-gold"
                        >
                          <FiEdit2 className="size-3" />
                          Edit
                        </button>
                      </li>
                    ))}
                  </ul>

                  <Switch
                    checked={form.isActive}
                    onChange={(value) => set("isActive", value)}
                    label="Visible in the store"
                    description="Turn off to publish it as hidden and show it later."
                  />
                </div>
              </div>
            </>
          )}
        </section>

        {formError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <FiAlertCircle className="mt-0.5 size-4 shrink-0" />
            {formError}
          </p>
        )}

        <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-card/95 p-3 shadow-lift backdrop-blur">
          {step === 0 ? (
            <Link href="/admin/dashboard" className="btn-outline">
              Cancel
            </Link>
          ) : (
            <button type="button" onClick={goBack} className="btn-outline">
              <FiArrowLeft />
              Back
            </button>
          )}

          <p className="hidden text-xs text-muted-foreground sm:block">
            Step {step + 1} of {steps.length}
          </p>

          {isLast ? (
            <button
              type="submit"
              disabled={saving || upload.isUploading}
              className="btn-gold"
            >
              {saving ? (
                <>
                  <span
                    aria-hidden
                    className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                  />
                  Publishing
                </>
              ) : upload.isUploading ? (
                "Uploading photos"
              ) : (
                <>
                  <FiCheck />
                  Publish book
                </>
              )}
            </button>
          ) : (
            <button
              type="submit"
              disabled={step === 0 && upload.isUploading}
              className="btn-gold"
            >
              {step === 0 && upload.isUploading ? (
                "Uploading photos"
              ) : (
                <>
                  Continue
                  <FiArrowRight />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
