"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiLogOut,
  FiUser,
  FiShoppingBag,
  FiTruck,
  FiChevronRight,
  FiGrid,
} from "react-icons/fi";
import { useAuth } from "./auth-provider";
  
const menuItems = [
  { href: "/profile", label: "Profile", icon: FiUser },
  { href: "/orders", label: "My Orders", icon: FiShoppingBag },
  { href: "/track-order", label: "Track Order", icon: FiTruck },
];

export function UserMenu() {
  const { user, role, logOut } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const label = user.name || user.email;
  const initial = (label || "?").charAt(0).toUpperCase();
  const isAdmin = role === "admin";

  const items = isAdmin
    ? [{ href: "/admin/dashboard", label: "Dashboard", icon: FiGrid }, ...menuItems]
    : menuItems;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        className="grid size-10 place-items-center overflow-hidden rounded-full border border-gold/40 bg-gold/10 font-serif text-gold transition-colors duration-300 hover:border-gold"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt=""
            referrerPolicy="no-referrer"
            className="size-full object-cover"
          />
        ) : (
          initial
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-50 mt-3 w-64 origin-top-right overflow-hidden rounded-2xl border border-gold/25 bg-card shadow-lift"
          >
            <div className="divider-gold" />
            <div className="flex items-center gap-3 px-5 py-4">
              <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gold/40 bg-gold/10 font-serif text-gold">
                {user.photoURL ? (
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
              <div className="min-w-0">
                <p className="truncate font-serif text-lg">
                  {user.name || "Reader"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
                {isAdmin && (
                  <p className="mt-1 inline-block rounded-full bg-gold/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold">
                    Admin
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-gold/15 p-2">
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-gold/10 hover:text-gold"
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                    <FiChevronRight className="size-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-gold/15 p-2">
              <button
                type="button"
                role="menuitem"
                onClick={async () => {
                  setOpen(false);
                  await logOut();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-gold/10 hover:text-gold"
              >
                <FiLogOut className="size-4" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}