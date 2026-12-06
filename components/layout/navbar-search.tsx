"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  FocusEvent,
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowUpLeft,
  FiClock,
  FiCornerDownLeft,
  FiSearch,
  FiTrendingUp,
  FiX,
} from "react-icons/fi";
import { HISTORY_LIMIT, useSearchHistory } from "@/hooks/use-search-history";
import { cn } from "@/lib/utils";

const trending = [
  "Atomic Habits",
  "Deep Work",
  "Paulo Coelho",
  "Money",
  "Eckhart Tolle",
];

const kbd = "rounded border border-gold/25 px-1.5 py-0.5 font-sans text-[10px]";

const subscribeNoop = () => () => {};
const getModKey = () =>
  /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl";
const getServerModKey = () => "Ctrl";

export function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { history, add, remove, clear } = useSearchHistory();
  const modKey = useSyncExternalStore(
    subscribeNoop,
    getModKey,
    getServerModKey,
  );

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (pathname !== "/books") setQuery("");
    setOpen(false);
    setActive(-1);
  }

  const trimmed = query.trim();
  const needle = trimmed.toLowerCase();

  const terms = needle
    ? history.filter((term) => {
        const lower = term.toLowerCase();
        return lower.includes(needle) && lower !== needle;
      })
    : history;

  const rowCount = terms.length + (trimmed ? 1 : 0);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;

    function dismiss() {
      setOpen(false);
      setActive(-1);
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) dismiss();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function closePanel() {
    setOpen(false);
    setActive(-1);
  }

  function submit(term: string) {
    const value = term.trim();
    if (!value) return;
    add(value);
    setQuery(value);
    closePanel();
    inputRef.current?.blur();
    router.push(`/books?q=${encodeURIComponent(value)}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active >= 0 && active < terms.length) submit(terms[active]);
    else submit(query);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget as Node | null;
    if (next && rootRef.current?.contains(next)) return;
    closePanel();
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      if (open) closePanel();
      else inputRef.current?.blur();
      return;
    }
    if (!rowCount) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current + 1) % rowCount);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current <= 0 ? rowCount - 1 : current - 1));
    }
  }

  return (
    <div
      ref={rootRef}
      onBlur={handleBlur}
      className="relative mx-auto w-full max-w-3xl"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onPointerDown={closePanel}
            className="fixed inset-0 -z-10 bg-background/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <form role="search" onSubmit={handleSubmit}>
        <div
          className={cn(
            "relative flex h-12 items-center rounded-full border bg-card transition-all duration-500 ease-out",
            open
              ? "border-gold shadow-gold-glow"
              : "border-gold/30 hover:border-gold/60",
          )}
        >
          <FiSearch
            className={cn(
              "ml-5 size-[18px] shrink-0 transition-colors duration-300",
              open ? "text-gold" : "text-muted-foreground",
            )}
          />

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(-1);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search by title or author"
            aria-label="Search books"
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? `${uid}-panel` : undefined}
            aria-autocomplete="list"
            aria-activedescendant={
              active >= 0 ? `${uid}-opt-${active}` : undefined
            }
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-full min-w-0 flex-1 bg-transparent px-4 text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
          />

          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                setActive(-1);
                setOpen(true);
                inputRef.current?.focus();
              }}
              className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-gold"
            >
              <FiX className="size-[18px]" />
            </button>
          )}

          {!query && (
            <kbd
              suppressHydrationWarning
              className="mr-4 hidden shrink-0 rounded-md border border-gold/25 px-2 py-0.5 font-sans text-[11px] tracking-wider text-muted-foreground sm:block"
            >
              {modKey} K
            </kbd>
          )}

          {query && (
            <button
              type="submit"
              disabled={!trimmed}
              aria-label="Search"
              className="btn-gold mr-1.5 h-9 shrink-0 rounded-full !px-5 !py-0 text-sm"
            >
              Search
            </button>
          )}

          <motion.span
            aria-hidden
            initial={false}
            animate={{ opacity: open ? 1 : 0, scaleX: open ? 1 : 0.3 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-10 -bottom-px h-px bg-gradient-to-r from-transparent via-gold-light to-transparent"
          />
        </div>
      </form>

      <AnimatePresence>
        {open && (
          <motion.div
            id={`${uid}-panel`}
            role="listbox"
            aria-label="Search history"
            onMouseDown={(event) => event.preventDefault()}
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full z-50 mt-3 origin-top overflow-hidden rounded-2xl border border-gold/25 bg-background shadow-lift"
          >
            <div className="divider-gold" />

            <div className="no-scrollbar max-h-[min(28rem,65vh)] overflow-y-auto p-2">
              {terms.length > 0 && (
                <section aria-label="Recent searches">
                  <div className="flex items-center justify-between px-4 pb-1 pt-3">
                    <p className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.28em] text-gold">
                      <span className="relative flex size-1.5">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold/70" />
                        <span className="relative inline-flex size-1.5 rounded-full bg-gold" />
                      </span>
                      {trimmed ? "From your history" : "Recent searches"}
                    </p>
                    {!trimmed && (
                      <button
                        type="button"
                        onClick={clear}
                        className="text-xs text-gold hover:underline"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  <ul>
                    {terms.map((term, index) => (
                      <li
                        key={term}
                        id={`${uid}-opt-${index}`}
                        role="option"
                        aria-selected={active === index}
                        onMouseEnter={() => setActive(index)}
                        className={cn(
                          "group flex items-center rounded-xl pr-2 transition-colors duration-200",
                          active === index &&
                            "bg-gold/10 shadow-[inset_2px_0_0_var(--gold)]",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => submit(term)}
                          className="flex min-w-0 flex-1 items-center gap-4 px-4 py-3.5 text-left"
                        >
                          <FiClock className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-gold" />
                          <span className="truncate">{term}</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Use ${term} in search field`}
                          onClick={() => {
                            setQuery(term);
                            setActive(-1);
                            inputRef.current?.focus();
                          }}
                          className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground opacity-0 transition-all hover:text-gold group-hover:opacity-100 focus-visible:opacity-100"
                        >
                          <FiArrowUpLeft className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${term} from history`}
                          onClick={() => remove(term)}
                          className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-gold hover:text-background"
                        >
                          <FiX className="size-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {!trimmed && terms.length === 0 && (
                <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                  Your recent searches will appear here.
                </p>
              )}

              {trimmed && (
                <ul
                  className={cn(
                    terms.length > 0 && "mt-1 border-t border-gold/15 pt-1",
                  )}
                >
                  <li
                    id={`${uid}-opt-${terms.length}`}
                    role="option"
                    aria-selected={active === terms.length}
                    onMouseEnter={() => setActive(terms.length)}
                    className={cn(
                      "rounded-xl transition-colors duration-200",
                      active === terms.length &&
                        "bg-gold/10 shadow-[inset_2px_0_0_var(--gold)]",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => submit(trimmed)}
                      className="flex w-full items-center gap-4 px-4 py-3.5 text-left"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
                        <FiSearch className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        Search for{" "}
                        <span className="text-gold">
                          &ldquo;{trimmed}&rdquo;
                        </span>
                      </span>
                      <FiCornerDownLeft className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                  </li>
                </ul>
              )}

              {!trimmed && (
                <section
                  aria-label="Trending searches"
                  className="mt-1 border-t border-gold/15 px-4 pb-3 pt-4"
                >
                  <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
                    <FiTrendingUp className="size-3.5 text-gold" />
                    Trending
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {trending.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => submit(term)}
                        className="rounded-full border border-gold/30 px-3.5 py-1.5 text-xs text-muted-foreground transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-background"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-gold/15 px-5 py-3 text-[11px] text-muted-foreground">
              <p className="hidden items-center gap-4 sm:flex">
                <span className="flex items-center gap-1.5">
                  <kbd className={kbd}>↑↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className={kbd}>↵</kbd>
                  Select
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className={kbd}>Esc</kbd>
                  Close
                </span>
              </p>
              <p>
                {history.length}/{HISTORY_LIMIT} saved
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
