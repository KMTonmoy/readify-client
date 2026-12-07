import type { ReactNode } from "react";
import { FaFacebook } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FiAlertCircle } from "react-icons/fi";
import type { SocialProvider } from "@/types/auth.types";

const providers: { id: SocialProvider; label: string; icon: ReactNode }[] = [
  { id: "google", label: "Google", icon: <FcGoogle className="size-5" /> },
  {
    id: "facebook",
    label: "Facebook",
    icon: <FaFacebook className="size-5 text-[#1877F2]" />,
  },
];

type SocialLoginProps = {
  loading: SocialProvider | null;
  error: string;
  disabled: boolean;
  onSelect: (provider: SocialProvider) => void;
};

export function SocialLogin({
  loading,
  error,
  disabled,
  onSelect,
}: SocialLoginProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4" aria-hidden>
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/40" />
        <span className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
          or
        </span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/40" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {providers.map((provider) => (
          <button
            key={provider.id}
            type="button"
            onClick={() => onSelect(provider.id)}
            disabled={disabled}
            aria-label={`Continue with ${provider.label}`}
            className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-gold/30 bg-background/60 text-sm font-medium tracking-wide transition-colors duration-300 hover:border-gold hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading === provider.id ? (
              <span
                aria-hidden
                className="size-4 animate-spin rounded-full border-2 border-gold border-t-transparent"
              />
            ) : (
              provider.icon
            )}
            {provider.label}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <FiAlertCircle className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}