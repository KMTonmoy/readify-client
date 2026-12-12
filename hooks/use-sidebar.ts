"use client";

import { useSyncExternalStore } from "react";

const KEY = "readify:sidebar";

export const SIDEBAR_MIN = 232;
export const SIDEBAR_MAX = 400;
export const SIDEBAR_DEFAULT = 288;
export const SIDEBAR_RAIL = 76;
export const SIDEBAR_COLLAPSE_AT = 150;

type SidebarState = { width: number; collapsed: boolean };

const serverState: SidebarState = {
  width: SIDEBAR_DEFAULT,
  collapsed: false,
};

const listeners = new Set<() => void>();
let state: SidebarState | null = null;

export const clampWidth = (value: number) =>
  Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, Math.round(value)));

function load(): SidebarState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return serverState;
    const parsed = JSON.parse(raw) as Partial<SidebarState>;
    return {
      width:
        typeof parsed.width === "number"
          ? clampWidth(parsed.width)
          : SIDEBAR_DEFAULT,
      collapsed: parsed.collapsed === true,
    };
  } catch {
    return serverState;
  }
}

function current() {
  if (state === null) state = load();
  return state;
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current()));
  } catch {}
}

function emit() {
  listeners.forEach((listener) => listener());
}

export const sidebarActions = {
  update(next: Partial<SidebarState>) {
    const previous = current();
    const merged = { ...previous, ...next };
    if (
      merged.width === previous.width &&
      merged.collapsed === previous.collapsed
    ) {
      return;
    }
    state = merged;
    emit();
  },
  commit() {
    save();
  },
  toggle() {
    state = { ...current(), collapsed: !current().collapsed };
    save();
    emit();
  },
  reset() {
    state = serverState;
    save();
    emit();
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSidebar() {
  const value = useSyncExternalStore(subscribe, current, () => serverState);
  return { ...value, ...sidebarActions };
}
