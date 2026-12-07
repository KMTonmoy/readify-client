"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { cn } from "@/lib/utils";
import type { AuthMode, AuthModalProps } from "@/types/auth.types";
import { AuthForm } from "./auth-form";

const ease = [0.22, 1, 0.36, 1] as const;

const tabs: { id: AuthMode; label: string }[] = [
  { id: "login", label: "Login" },
  { id: "register", label: "Register" },
];

const copy = {
  login: {
    eyebrow: "Welcome back",
    title: "Sign in to Readify",
    text: "Pick up where you left off and keep your wishlist close.",
  },
  register: {
    eyebrow: "Join us",
    title: "Create your account",
    text: "Save favourites, track orders and check out faster.",
  },
} as const;

const focusable =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const subscribeNoop = () => () => {};
const getClient = () => true;
const getServer = () => false;

function Dialog({
  mode,
  onModeChange,
  onClose,
  onSubmit,
  onSocialLogin,
}: Omit<AuthModalProps, "open">) {
  const uid = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const { overflow, paddingRight } = document.body.style;

    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const items = panelRef.current.querySelectorAll<HTMLElement>(focusable);
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;

      if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto p-4">
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
        className="fixed inset-0 bg-background/70 backdrop-blur-md"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.4, ease }}
        className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-gold/30 bg-card shadow-lift"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-48"
          style={{
            background:
              "radial-gradient(70% 100% at 50% 0%, color-mix(in srgb, var(--gold) 22%, transparent), transparent 75%)",
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-gold/25 text-muted-foreground transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-background"
        >
          <FiX className="size-5" />
        </button>

        <div className="relative px-6 pb-8 pt-8 sm:px-9 sm:pt-10">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="size-2 rotate-45 border border-gold" />
            <span className="font-serif text-xl tracking-wide text-gold-gradient">
              Readify
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Account"
            className="relative mt-7 grid grid-cols-2 rounded-full border border-gold/25 bg-background/60 p-1"
          >
            {tabs.map((tab) => {
              const selected = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => onModeChange(tab.id)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "ArrowRight" ||
                      event.key === "ArrowLeft"
                    ) {
                      event.preventDefault();
                      onModeChange(tab.id === "login" ? "register" : "login");
                    }
                  }}
                  className={cn(
                    "relative isolate rounded-full py-2.5 text-sm font-medium tracking-wide transition-colors duration-300",
                    selected
                      ? "text-background"
                      : "text-muted-foreground hover:text-gold",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="auth-tab"
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-gold-light via-gold to-gold-dark"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 36,
                      }}
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            id={`${uid}-panel`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${mode}`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease }}
              >
                <div className="mt-8">
                  <p className="flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-gold">
                    <span aria-hidden className="h-px w-8 bg-gold" />
                    {copy[mode].eyebrow}
                  </p>
                  <h2
                    id={`${uid}-title`}
                    className="mt-3 text-3xl sm:text-[2rem]"
                  >
                    {copy[mode].title}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {copy[mode].text}
                  </p>
                </div>

                <div className="mt-7">
                  <AuthForm
                    mode={mode}
                    onSwitch={onModeChange}
                    onDone={onClose}
                    onSubmit={onSubmit}
                    onSocialLogin={onSocialLogin}
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function AuthModal({ open, ...rest }: AuthModalProps) {
  const isClient = useSyncExternalStore(subscribeNoop, getClient, getServer);
  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && <Dialog key="auth" {...rest} />}
    </AnimatePresence>,
    document.body,
  );
}