"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowRight, FiMenu, FiShoppingBag, FiX } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "../ui/ThemeToggle";
import { cn } from "@/lib/utils";
import { SearchBar } from "./navbar-search";

const links = [
  { href: "/books", label: "Books" },
  { href: "/categories", label: "Categories" },
  { href: "/new-arrivals", label: "New arrivals" },
  { href: "/about", label: "About" },
];

type NavbarProps = {
  cartCount?: number;
};

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

const getScrolled = () => window.scrollY > 12;
const getServerScrolled = () => false;

export function Navbar({ cartCount = 0 }: NavbarProps) {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    getScrolled,
    getServerScrolled,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-shadow duration-500",
        scrolled && "shadow-[0_16px_40px_-24px_rgb(0_0_0/0.65)]",
      )}
    >
      <div className="glass">
        <div
          className={cn(
            "container-luxe flex items-center justify-between transition-[height] duration-500 ease-out md:grid md:grid-cols-[1fr_auto_1fr]",
            scrolled ? "h-14" : "h-[4.5rem]",
          )}
        >
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 justify-self-start"
          >
            <span
              aria-hidden
              className="size-2 rotate-45 border border-gold transition-transform duration-700 group-hover:rotate-[225deg] group-hover:bg-gold"
            />
            <span className="font-serif text-2xl tracking-wide text-gold-gradient">
              Readify
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-10 md:flex"
          >
            {links.map((link) => {
              const current = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "relative whitespace-nowrap py-2 text-sm tracking-wide transition-colors duration-300",
                    current
                      ? "text-gold"
                      : "text-muted-foreground hover:text-gold",
                  )}
                >
                  {link.label}
                  {current && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-gold"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 justify-self-end">
            <ThemeToggle />

            <Button variant="ghost" size="icon" asChild className="relative">
              <Link href="/cart" aria-label={`Cart, ${cartCount} items`}>
                <FiShoppingBag className="size-5" />
                {cartCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-gold text-[10px] font-semibold text-background">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((value) => !value)}
            >
              {menuOpen ? (
                <FiX className="size-5" />
              ) : (
                <FiMenu className="size-5" />
              )}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="overflow-hidden border-t border-border md:hidden"
            >
              <div className="container-luxe flex flex-col py-2">
                {links.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.3 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex items-center justify-between border-b border-border/60 py-4 font-serif text-xl transition-colors hover:text-gold",
                        isActive(link.href) && "text-gold",
                      )}
                    >
                      {link.label}
                      <FiArrowRight className="size-4 text-gold" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      <div className="relative border-b border-gold/20 bg-background/95">
        <div
          className={cn(
            "container-luxe transition-[padding] duration-500 ease-out",
            scrolled ? "py-2" : "py-3.5",
          )}
        >
          <SearchBar />
        </div>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent opacity-60"
        />
      </div>
    </header>
  );
}
