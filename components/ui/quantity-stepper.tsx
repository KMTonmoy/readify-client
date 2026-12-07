"use client";

import { FiMinus, FiPlus } from "react-icons/fi";
import { cn } from "@/lib/utils";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: "sm" | "md";
  className?: string;
};

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  label = "item",
  size = "md",
  className,
}: QuantityStepperProps) {
  const box = size === "sm" ? "size-9" : "size-12";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-gold/40",
        className
      )}
    >
      <button
        type="button"
        aria-label={`Decrease quantity of ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={cn(
          box,
          "grid place-items-center rounded-full text-gold transition-colors hover:bg-gold/10 disabled:opacity-40 disabled:hover:bg-transparent"
        )}
      >
        <FiMinus className="size-4" />
      </button>
      <span
        aria-live="polite"
        className={cn(
          "text-center font-medium",
          size === "sm" ? "w-8 text-sm" : "w-10"
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity of ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={cn(
          box,
          "grid place-items-center rounded-full text-gold transition-colors hover:bg-gold/10 disabled:opacity-40 disabled:hover:bg-transparent"
        )}
      >
        <FiPlus className="size-4" />
      </button>
    </div>
  );
}