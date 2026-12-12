"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  FiChevronsLeft,
  FiChevronsRight,
  FiExternalLink,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiPlusCircle,
  FiShield,
  FiX,
} from "react-icons/fi";
import { useAuth } from "@/providers/auth-provider";
import {
  SIDEBAR_COLLAPSE_AT,
  SIDEBAR_MAX,
  SIDEBAR_MIN,
  SIDEBAR_RAIL,
  clampWidth,
  useSidebar,
} from "@/hooks/use-sidebar";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: IconType;
  exact: boolean;
};

const nav: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: FiGrid, exact: true },
  {
    href: "/admin/dashboard/add-product",
    label: "Add product",
    icon: FiPlusCircle,
    exact: false,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

function useIsCurrent() {
  const pathname = usePathname();
  return (item: NavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function Avatar({ size }: { size: "sm" | "md" }) {
  const { user } = useAuth();
  const initial = (
    (user?.name || user?.email || "A").charAt(0) || "A"
  ).toUpperCase();

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full border border-gold/40 bg-gold/10 font-serif text-gold",
        size === "md" ? "size-11 text-lg" : "size-9 text-base",
      )}
    >
      {user?.photoURL ? (
        <img
          src={user.photoURL}
          alt=""
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}

type RowProps = {
  href?: string;
  label: string;
  icon: IconType;
  collapsed: boolean;
  current?: boolean;
  onClick?: () => void;
};

function Row({
  href,
  label,
  icon: Icon,
  collapsed,
  current,
  onClick,
}: RowProps) {
  const className = cn(
    "group/row relative flex h-11 w-full items-center gap-3 rounded-xl border text-sm tracking-wide transition-colors duration-300",
    collapsed ? "justify-center px-0" : "px-3.5",
    current
      ? "border-gold/45 bg-gold/10 font-medium text-gold"
      : "border-transparent text-muted-foreground hover:border-gold/25 hover:bg-gold/5 hover:text-gold",
  );

  const content = (
    <>
      {current && (
        <span
          aria-hidden
          className="absolute inset-y-2 -left-px w-0.5 rounded-full bg-gold"
        />
      )}
      <Icon className="size-[18px] shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
      {collapsed && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-gold/30 bg-card px-3 py-1.5 text-xs text-foreground opacity-0 shadow-lift transition-opacity duration-200 group-hover/row:opacity-100 group-focus-visible/row:opacity-100"
        >
          {label}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        aria-label={collapsed ? label : undefined}
        onClick={onClick}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={collapsed ? label : undefined}
      onClick={onClick}
      className={className}
    >
      {content}
    </button>
  );
}

function SidebarBody({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { user, logOut } = useAuth();
  const isCurrent = useIsCurrent();

  return (
    <>
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-gold/20 bg-gold/5 transition-all duration-300",
          collapsed ? "justify-center p-2" : "p-3",
        )}
      >
        <Avatar size={collapsed ? "sm" : "md"} />
        {!collapsed && (
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-gold">
              <FiShield className="size-3" />
              Admin
            </p>
            <p className="mt-0.5 truncate font-serif text-base leading-tight">
              {user?.name || "Administrator"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6">
        {!collapsed && (
          <p className="mb-2 px-3.5 text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
            Manage
          </p>
        )}
        <nav aria-label="Admin" className="flex flex-col gap-1.5">
          {nav.map((item) => (
            <Row
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              collapsed={collapsed}
              current={isCurrent(item)}
              onClick={onNavigate}
            />
          ))}
        </nav>
      </div>

      <div className="mt-auto space-y-1.5 border-t border-gold/15 pt-4">
        <Row
          href="/"
          label="View store"
          icon={FiExternalLink}
          collapsed={collapsed}
          onClick={onNavigate}
        />
        <Row
          label="Sign out"
          icon={FiLogOut}
          collapsed={collapsed}
          onClick={() => {
            onNavigate?.();
            void logOut();
          }}
        />
      </div>
    </>
  );
}

export function AdminSidebar() {
  const { width, collapsed, update, commit, toggle, reset } = useSidebar();
  const asideRef = useRef<HTMLElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging || !asideRef.current) return;
    const raw = event.clientX - asideRef.current.getBoundingClientRect().left;
    if (raw < SIDEBAR_COLLAPSE_AT) update({ collapsed: true });
    else update({ collapsed: false, width: clampWidth(raw) });
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    commit();
  }

  function onHandleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (collapsed) return;
      if (width - 16 < SIDEBAR_MIN) update({ collapsed: true });
      else update({ width: clampWidth(width - 16) });
      commit();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      update({ collapsed: false, width: clampWidth(width + 16) });
      commit();
    } else if (event.key === "Enter") {
      event.preventDefault();
      toggle();
    } else if (event.key === "Home") {
      event.preventDefault();
      reset();
    }
  }

  const current = collapsed ? SIDEBAR_RAIL : width;

  return (
    <aside
      ref={asideRef}
      aria-label="Admin sidebar"
      style={{ width: current }}
      className={cn(
        "sticky top-40 z-30 ml-4 mt-6 hidden h-[calc(100dvh-11rem)] shrink-0 self-start rounded-3xl border border-gold/25 bg-card lg:block",
        "shadow-[0_18px_50px_-18px_rgb(0_0_0/0.35)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.04),0_0_60px_-10px_rgb(255_255_255/0.2)]",
        dragging ? "select-none" : "transition-[width] duration-300 ease-out",
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent"
      />

      <div className="flex h-full flex-col p-3">
        <div
          className={cn(
            "mb-4 flex items-center",
            collapsed ? "justify-center" : "justify-between px-1",
          )}
        >
          {!collapsed && (
            <span className="font-serif text-lg tracking-wide text-gold-gradient">
              Console
            </span>
          )}
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title="Ctrl+B"
            className="grid size-9 place-items-center rounded-full border border-gold/25 text-muted-foreground transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-background"
          >
            {collapsed ? (
              <FiChevronsRight className="size-4" />
            ) : (
              <FiChevronsLeft className="size-4" />
            )}
          </button>
        </div>

        <SidebarBody collapsed={collapsed} />
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        aria-valuemin={SIDEBAR_RAIL}
        aria-valuemax={SIDEBAR_MAX}
        aria-valuenow={current}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={toggle}
        onKeyDown={onHandleKey}
        className="group/handle absolute -right-2 top-0 z-40 flex h-full w-4 cursor-col-resize touch-none justify-center outline-none"
      >
        <span
          aria-hidden
          className={cn(
            "my-10 h-[calc(100%-5rem)] w-0.5 rounded-full transition-all duration-300",
            dragging
              ? "bg-gold shadow-[0_0_14px_2px_color-mix(in_srgb,var(--gold)_70%,transparent)]"
              : "bg-transparent group-hover/handle:bg-gold/70 group-focus-visible/handle:bg-gold",
          )}
        />
      </div>
    </aside>
  );
}

export function AdminMobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <div className="flex items-center justify-between border-b border-gold/15 px-5 py-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          aria-haspopup="dialog"
          className="inline-flex items-center gap-2.5 rounded-full border border-gold/30 px-4 py-2 text-sm text-muted-foreground transition-colors duration-300 hover:border-gold hover:text-gold"
        >
          <FiMenu className="size-4" />
          Menu
        </button>
        <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-gold">
          <FiShield className="size-3.5" />
          Admin
        </span>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[60]">
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-background/70 backdrop-blur-sm"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Admin menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease }}
              className="absolute inset-y-0 left-0 flex w-[19rem] max-w-[86vw] flex-col border-r border-gold/25 bg-card p-4 shadow-[0_0_60px_-10px_rgb(0_0_0/0.5)] dark:shadow-[0_0_60px_-10px_rgb(255_255_255/0.2)]"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-serif text-lg tracking-wide text-gold-gradient">
                  Console
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close admin menu"
                  className="grid size-9 place-items-center rounded-full border border-gold/25 text-muted-foreground transition-colors hover:border-gold hover:bg-gold hover:text-background"
                >
                  <FiX className="size-4" />
                </button>
              </div>

              <SidebarBody
                collapsed={false}
                onNavigate={() => setOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
