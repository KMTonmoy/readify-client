"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  once?: boolean;
  className?: string;
};

export function Reveal({
  children,
  delay = 0,
  y = 28,
  once = true,
  className,
}: RevealProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={cn("h-full", className)}
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once, margin: "0px 0px -80px 0px" }}
        transition={{ duration: 0.7, delay, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}