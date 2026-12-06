"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "readify:search-history";
const EMPTY = "[]";

export const HISTORY_LIMIT = 10;

const listeners = new Set<() => void>();
let memory: string | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      memory = null;
      listener();
    }
  }

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  if (memory !== null) return memory;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

function getServerSnapshot() {
  return EMPTY;
}

function parse(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is string =>
          typeof item === "string" && item.trim() !== "",
      )
      .slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

function write(items: string[]) {
  const raw = JSON.stringify(items.slice(0, HISTORY_LIMIT));
  memory = raw;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {}
  emit();
}

export function useSearchHistory() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const history = useMemo(() => parse(raw), [raw]);

  const add = useCallback((term: string) => {
    const value = term.trim();
    if (!value) return;
    const current = parse(getSnapshot());
    write([
      value,
      ...current.filter((item) => item.toLowerCase() !== value.toLowerCase()),
    ]);
  }, []);

  const remove = useCallback((term: string) => {
    write(parse(getSnapshot()).filter((item) => item !== term));
  }, []);

  const clear = useCallback(() => write([]), []);

  return { history, add, remove, clear };
}
