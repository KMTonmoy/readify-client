"use client";

import Image from "next/image";
import { useState } from "react";
import type { Book } from "@/types/book";

function DesignedCover({ book }: { book: Book }) {
  return (
    <div
      className="relative flex size-full flex-col justify-between overflow-hidden p-6"
      style={{ background: book.cover, color: book.text }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.45), transparent 10%)",
        }}
      />
      <div
        className="absolute inset-2.5 border"
        style={{ borderColor: book.accent, opacity: 0.35 }}
      />
      <div
        className="absolute -bottom-16 -right-16 size-48 rounded-full border-[10px]"
        style={{ borderColor: book.accent, opacity: 0.25 }}
      />
      <p className="relative text-xs uppercase tracking-[0.2em] opacity-80">
        {book.author}
      </p>
      <div className="relative">
        <h3 className="font-serif text-2xl font-semibold leading-tight">
          {book.title}
        </h3>
        <div className="mt-3 h-1 w-10" style={{ background: book.accent }} />
      </div>
    </div>
  );
}

export function BookCover({ book }: { book: Book }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(book.image) && failedSrc !== book.image;

  if (showImage && book.image) {
    return (
      <Image
        src={book.image}
        alt={book.title}
        fill
        sizes="(min-width: 1024px) 22vw, 45vw"
        className="object-cover"
        onError={() => setFailedSrc(book.image ?? null)}
      />
    );
  }

  return <DesignedCover book={book} />;
}
