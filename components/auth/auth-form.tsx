"use client";

import { useId, useState } from "react";
import type { FormEvent, InputHTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheck,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiUser,
} from "react-icons/fi";
import { cn } from "@/lib/utils";
import type {
  AuthMode,
  FieldErrors,
  SocialHandler,
  SocialProvider,
  SubmitHandler,
} from "@/types/auth.types";
import { SocialLogin } from "./social-login";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"];
const providerNames: Record<SocialProvider, string> = {
  google: "Google",
  facebook: "Facebook",
};

function strengthOf(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  trailing?: ReactNode;
};

function Field({ id, label, icon, error, trailing, ...input }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground"
      >
        {label}
      </label>
      <div
        className={cn(
          "flex h-12 items-center rounded-xl border bg-background/60 transition-colors duration-300 focus-within:border-gold",
          error ? "border-destructive" : "border-gold/30 hover:border-gold/60",
        )}
      >
        <span className="pointer-events-none ml-4 text-muted-foreground">
          {icon}
        </span>
        <input
          {...input}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] text-foreground outline-none placeholder:text-muted-foreground/70"
        />
        {trailing}
      </div>
      {error && (
        <p
          id={`${id}-error`}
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

type CheckProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  error?: string;
};

function Check({ checked, onChange, children, error }: CheckProps) {
  return (
    <div>
      <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="grid size-5 shrink-0 place-items-center rounded border border-gold/50 text-transparent transition-colors duration-300 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-background peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
        >
          <FiCheck className="size-3.5" />
        </span>
        <span>{children}</span>
      </label>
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

type AuthFormProps = {
  mode: AuthMode;
  onSwitch: (mode: AuthMode) => void;
  onDone: () => void;
  onSubmit?: SubmitHandler;
  onSocialLogin?: SocialHandler;
};

export function AuthForm({
  mode,
  onSwitch,
  onDone,
  onSubmit,
  onSocialLogin,
}: AuthFormProps) {
  const uid = useId();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [socialError, setSocialError] = useState("");
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(
    null,
  );
  const [success, setSuccess] = useState(false);

  const strength = strengthOf(password);
  const busy = loading || socialLoading !== null;

  function validate() {
    const next: FieldErrors = {};
    if (isRegister && name.trim().length < 2) {
      next.name = "Please enter your full name.";
    }
    if (!emailPattern.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!password) {
      next.password = "Enter your password.";
    } else if (isRegister && password.length < 8) {
      next.password = "Use at least 8 characters.";
    }
    if (isRegister && !terms) {
      next.terms = "Please accept the terms to continue.";
    }
    return next;
  }

  function finish() {
    setSuccess(true);
    window.setTimeout(onDone, 900);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const next = validate();
    setErrors(next);
    setFormError("");
    setSocialError("");
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      await onSubmit?.(mode, {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      finish();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
      setLoading(false);
    }
  }

  async function handleSocial(provider: SocialProvider) {
    if (busy) return;
    setFormError("");
    setSocialError("");

    if (!onSocialLogin) {
      setSocialError(`${providerNames[provider]} sign-in is not connected yet.`);
      return;
    }

    setSocialLoading(provider);
    try {
      await onSocialLogin(provider);
      finish();
    } catch (error) {
      setSocialError(
        error instanceof Error
          ? error.message
          : "Could not sign in. Please try again.",
      );
      setSocialLoading(null);
    }
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center py-10 text-center"
      >
        <span className="grid size-16 place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold shadow-gold-glow">
          <FiCheck className="size-7" />
        </span>
        <h3 className="mt-6 text-2xl">
          {isRegister ? "Welcome to Readify" : "You are signed in"}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {isRegister
            ? "Your account has been created."
            : "Good to see you again."}
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {isRegister && (
        <Field
          id={`${uid}-name`}
          label="Full name"
          icon={<FiUser className="size-[18px]" />}
          error={errors.name}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          autoComplete="name"
        />
      )}

      <Field
        id={`${uid}-email`}
        label="Email"
        icon={<FiMail className="size-[18px]" />}
        error={errors.email}
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        autoComplete="email"
      />

      <div>
        <Field
          id={`${uid}-password`}
          label="Password"
          icon={<FiLock className="size-[18px]" />}
          error={errors.password}
          type={show ? "text" : "password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={isRegister ? "At least 8 characters" : "Your password"}
          autoComplete={isRegister ? "new-password" : "current-password"}
          trailing={
            <button
              type="button"
              onClick={() => setShow((value) => !value)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
              className="mr-2 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-gold"
            >
              {show ? (
                <FiEyeOff className="size-[18px]" />
              ) : (
                <FiEye className="size-[18px]" />
              )}
            </button>
          }
        />

        {isRegister && password && (
          <div className="mt-3" aria-live="polite">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors duration-500",
                    strength >= step ? "bg-gold" : "bg-gold/15",
                  )}
                />
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Strength: {strengthLabels[strength]}
            </p>
          </div>
        )}
      </div>

      {isRegister ? (
        <Check checked={terms} onChange={setTerms} error={errors.terms}>
          I agree to the terms of service and privacy policy.
        </Check>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <Check checked={remember} onChange={setRemember}>
            Remember me
          </Check>
          <button
            type="button"
            className="text-sm text-gold transition-colors hover:underline"
          >
            Forgot password?
          </button>
        </div>
      )}

      {formError && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <FiAlertCircle className="size-4 shrink-0" />
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="btn-gold h-12 w-full rounded-xl"
      >
        {loading ? (
          <>
            <span
              aria-hidden
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
            Please wait
          </>
        ) : (
          <>
            {isRegister ? "Create account" : "Sign in"}
            <FiArrowRight />
          </>
        )}
      </button>

      <SocialLogin
        loading={socialLoading}
        error={socialError}
        disabled={busy}
        onSelect={handleSocial}
      />

      <p className="text-center text-sm text-muted-foreground">
        {isRegister ? "Already have an account?" : "New to Readify?"}{" "}
        <button
          type="button"
          onClick={() => onSwitch(isRegister ? "login" : "register")}
          className="font-medium text-gold hover:underline"
        >
          {isRegister ? "Sign in" : "Create an account"}
        </button>
      </p>
    </form>
  );
}