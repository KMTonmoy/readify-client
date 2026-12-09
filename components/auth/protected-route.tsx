"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FiAlertTriangle, FiLock, FiRefreshCw } from "react-icons/fi";
import { useAuth } from "@/components/auth/auth-provider";
import { useRole } from "@/hooks/use-role";
import type { Role } from "@/types/auth.types";

type ProtectedRouteProps = {
  children: ReactNode;
  roles?: Role[];
  redirectTo?: string;
  logoutOnDeny?: boolean;
  fallback?: ReactNode;
};

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6">
      <div className="flex max-w-sm flex-col items-center text-center">
        {children}
      </div>
    </div>
  );
}

export function ProtectedRoute({
  children,
  roles = ["admin"],
  redirectTo = "/",
  logoutOnDeny = true,
  fallback,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { logOut } = useAuth();
  const { user, role, loading, error, refresh } = useRole();
  const handled = useRef(false);

  const allowed = role !== null && roles.includes(role);

  useEffect(() => {
    if (loading || error || handled.current) return;

    if (!user) {
      handled.current = true;
      router.replace(redirectTo);
      return;
    }

    if (!allowed) {
      handled.current = true;
      if (logoutOnDeny) void logOut();
      else router.replace(redirectTo);
    }
  }, [loading, error, user, allowed, logoutOnDeny, redirectTo, router, logOut]);

  if (loading) {
    return (
      fallback ?? (
        <Screen>
          <span
            aria-hidden
            className="size-10 animate-spin rounded-full border-2 border-gold border-t-transparent"
          />
          <p className="mt-6 text-sm text-muted-foreground">
            Checking your access
          </p>
        </Screen>
      )
    );
  }

  if (error) {
    return (
      <Screen>
        <span className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold">
          <FiAlertTriangle className="size-6" />
        </span>
        <h2 className="mt-6 text-2xl">We could not verify your access</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The server did not respond. You are still signed in.
        </p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="btn-gold mt-6"
        >
          <FiRefreshCw />
          Try again
        </button>
      </Screen>
    );
  }

  if (!user || !allowed) {
    return (
      <Screen>
        <span className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold">
          <FiLock className="size-6" />
        </span>
        <h2 className="mt-6 text-2xl">Access denied</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {user
            ? "You do not have permission to view this page. Signing you out."
            : "Please sign in to continue."}
        </p>
      </Screen>
    );
  }

  return <>{children}</>;
}