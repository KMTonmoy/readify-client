"use client";

import { useState } from "react";
import { FiCheck, FiTag, FiX } from "react-icons/fi";
import { useCart } from "../../app/providers/cart-provider";
 
export function PromoCode() {
  const { promo, applyPromo, removePromo } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function handleApply() {
    if (applyPromo(code)) {
      setCode("");
      setError("");
    } else {
      setError("That code isn't valid. Try READIFY10.");
    }
  }

  if (promo) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 text-gold">
          <FiCheck />
          {promo} applied
        </span>
        <button
          type="button"
          aria-label="Remove promo code"
          onClick={removePromo}
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          <FiX />
        </button>
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor="promo"
        className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"
      >
        <FiTag className="size-4" />
        Promo code
      </label>
      <div className="flex gap-2">
        <input
          id="promo"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleApply();
            }
          }}
          placeholder="Enter code"
          className="input-luxe rounded-full"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "promo-error" : undefined}
        />
        <button
          type="button"
          onClick={handleApply}
          disabled={!code.trim()}
          className="btn-outline shrink-0 px-5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Apply
        </button>
      </div>
      {error && (
        <p id="promo-error" role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}