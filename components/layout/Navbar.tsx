"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowRight,
  FiMenu,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "../ui/ThemeToggle";
import { cn } from "@/lib/utils";
import { SearchBar } from "./navbar-search";
import { AuthModal } from "@/components/auth/auth-modal";
import { useAuth } from "@/providers/auth-provider";
import { UserMenu } from "@/providers/user-menu";
import type { AuthMode } from "@/types/auth.types";

const links = [
  { href: "/", label: "Home" },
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

const getScrolled = () => window.scrollY > 24;
const getServerScrolled = () => false;

const spring = { type: "spring", stiffness: 420, damping: 36 } as const;

export function Navbar({ cartCount = 0 }: NavbarProps) {
  const pathname = usePathname();
  const { user, loading, submitAuth, socialAuth } = useAuth();
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    getScrolled,
    getServerScrolled,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  function openAuth(mode: AuthMode) {
    setMenuOpen(false);
    setAuthMode(mode);
    setAuthOpen(true);
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-shadow duration-500",
        scrolled && "shadow-[0_16px_40px_-24px_rgb(0_0_0/0.65)]",
      )}
    >
      <div
        className={cn(
          "glass transition-colors duration-500",
          scrolled && "bg-background/90",
        )}
      >
        <div className="container-luxe flex h-[4.25rem] items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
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
            className="hidden items-center gap-1.5 md:flex"
          >
            {links.map((link) => {
              const current = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "group relative isolate whitespace-nowrap rounded-[3px] px-4 py-2 text-sm tracking-wide transition-colors duration-300",
                    current
                      ? "font-medium text-gold"
                      : "text-muted-foreground hover:text-gold",
                  )}
                >
                  {current ? (
                    <motion.span
                      layoutId="nav-box"
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-[3px] border border-gold/45 bg-gold/10"
                      transition={spring}
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-[3px] border border-transparent transition-colors duration-300 group-hover:border-gold/25"
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 justify-self-end">
            <ThemeToggle />

            {user ? (
              <UserMenu />
            ) : loading ? (
              <span aria-hidden className="size-10" />
            ) : (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Sign in or register"
                aria-haspopup="dialog"
                aria-expanded={authOpen}
                onClick={() => openAuth("login")}
                className="hover:text-gold"
              >
                <FiUser className="size-5" />
              </Button>
            )}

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
              <div className="container-luxe flex flex-col gap-2 py-3">
                {links.map((link, i) => {
                  const current = isActive(link.href);
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * i, duration: 0.3 }}
                    >
                      <Link
                        href={link.href}
                        aria-current={current ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-[3px] border px-4 py-3.5 font-serif text-xl transition-colors duration-300",
                          current
                            ? "border-gold/45 bg-gold/10 text-gold"
                            : "border-transparent hover:border-gold/25 hover:text-gold",
                        )}
                      >
                        {link.label}
                        <FiArrowRight className="size-4 text-gold" />
                      </Link>
                    </motion.div>
                  );
                })}

                {!user && !loading && (
                  <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * links.length, duration: 0.3 }}
                    className="mt-2 grid grid-cols-2 gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => openAuth("login")}
                      className="btn-outline"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuth("register")}
                      className="btn-gold"
                    >
                      Register
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      <div
        className={cn(
          "relative border-b bg-background/95 transition-colors duration-500",
          scrolled ? "border-gold/30" : "border-gold/20",
        )}
      >
        <div className="container-luxe py-3">
          <SearchBar />
        </div>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent transition-opacity duration-500",
            scrolled ? "opacity-100" : "opacity-50",
          )}
        />
      </div>

      <AuthModal
        open={authOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setAuthOpen(false)}
        onSubmit={submitAuth}
        onSocialLogin={socialAuth}
      />
    </header>
  );
}
