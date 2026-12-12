"use client";

import { useSyncExternalStore } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/providers/theme-provider";

const subscribeNoop = () => () => {};
const getClient = () => true;
const getServer = () => false;

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeNoop, getClient, getServer);

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="hover:text-gold"
    >
      {mounted ? (
        isDark ? (
          <FiSun className="size-5" />
        ) : (
          <FiMoon className="size-5" />
        )
      ) : (
        <span aria-hidden className="size-5" />
      )}
    </Button>
  );
}
