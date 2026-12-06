"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiChevronDown, FiSearch, FiX } from "react-icons/fi";
import { cn } from "@/lib/utils";
import type { CategoryOption } from "@/lib/books";

type CatalogFiltersProps = {
  categories: CategoryOption[];
  total: number;
};

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

type ChipProps = {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

function Chip({ active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition-colors duration-300",
        active
          ? "border-gold bg-gold text-background"
          : "border-gold/30 text-muted-foreground hover:border-gold hover:text-gold"
      )}
    >
      {children}
    </button>
  );
}

export function CatalogFilters({ categories, total }: CatalogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "featured";
  const hasFilters = Boolean(query || category || sort !== "featured");

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(next: Record<string, string>) {
    const params = new URLSearchParams(window.location.search);

    Object.entries(next).forEach(([key, value]) => {
      const isDefault = key === "sort" && value === "featured";
      if (value && !isDefault) params.set(key, value);
      else params.delete(key);
    });

    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  }

  function handleSearch(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update({ q: value.trim() }), 300);
  }

  function clearAll() {
    clearTimeout(timer.current);
    setQuery("");
    update({ q: "", category: "", sort: "" });
  }

  return (
    <div className="mt-10 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <FiSearch className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search by title or author"
            aria-label="Search books"
            className="input-luxe rounded-full pl-12 pr-12"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => handleSearch("")}
              className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-gold"
            >
              <FiX />
            </button>
          )}
        </div>

        <div className="relative md:w-60">
          <label htmlFor="sort-books" className="sr-only">
            Sort books
          </label>
          <select
            id="sort-books"
            value={sort}
            onChange={(event) => update({ sort: event.target.value })}
            className="input-luxe cursor-pointer appearance-none rounded-full pr-10"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value} className="bg-card">
                {option.label}
              </option>
            ))}
          </select>
          <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter by category"
        className="flex flex-wrap gap-2"
      >
        <Chip active={!category} onClick={() => update({ category: "" })}>
          All
        </Chip>
        {categories.map((item) => (
          <Chip
            key={item.slug}
            active={category === item.slug}
            onClick={() => update({ category: item.slug })}
          >
            {item.label} ({item.count})
          </Chip>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p aria-live="polite">
          {total} {total === 1 ? "book" : "books"}
          {isPending && " · updating"}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-gold hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}