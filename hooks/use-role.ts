"use client";

import { useAuth } from "@/components/auth/auth-provider";

export function useRole() {
  const { user, role, roleStatus, loading, refreshRole } = useAuth();

  const checking =
    loading ||
    (user !== null && roleStatus !== "ready" && roleStatus !== "error");

  return {
    user,
    role,
    isLoggedIn: user !== null,
    isAdmin: role === "admin",
    isUser: role === "user",
    loading: checking,
    error: user !== null && roleStatus === "error",
    refresh: refreshRole,
  };
}