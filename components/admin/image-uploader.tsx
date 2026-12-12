"use client";

import { useId, useState } from "react";
import type { DragEvent } from "react";
import { FiAlertCircle, FiStar, FiUploadCloud, FiX } from "react-icons/fi";
import type { ImageUploadState } from "@/hooks/use-image-upload";
import { cn } from "@/lib/utils";
import { ACCEPTED_TYPES, MAX_FILE_MB } from "@/lib/cloudinary";

type ImageUploaderProps = {
  upload: ImageUploadState;
  error?: string;
};

export function ImageUploader({ upload, error }: ImageUploaderProps) {
  const uid = useId();
  const [dragging, setDragging] = useState(false);

  const {
    urls,
    pending,
    notice,
    max,
    slots,
    count,
    addFiles,
    remove,
    makeCover,
    dismiss,
  } = upload;

  const message = error || notice;

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Photos
        </p>
        <p
          aria-live="polite"
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium",
            count > 0
              ? "border-gold/50 bg-gold/10 text-gold"
              : "border-gold/25 text-muted-foreground",
          )}
        >
          {count}/{max}
        </p>
      </div>

      {slots > 0 && (
        <label
          htmlFor={`${uid}-file`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "mt-3 flex cursor-pointer flex-col items-center rounded-2xl border border-dashed px-6 py-10 text-center transition-colors duration-300",
            dragging
              ? "border-gold bg-gold/10"
              : "border-gold/40 hover:border-gold hover:bg-gold/5",
          )}
        >
          <span className="grid size-12 place-items-center rounded-full border border-gold/40 text-gold">
            <FiUploadCloud className="size-5" />
          </span>
          <span className="mt-4 text-sm">
            <span className="text-gold">Click to upload</span> or drag and drop
          </span>
          <span className="mt-1 text-xs text-muted-foreground">
            JPG, PNG or WebP, up to {MAX_FILE_MB} MB each. {slots} more allowed.
          </span>
          <input
            id={`${uid}-file`}
            type="file"
            multiple
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      )}

      {message && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-1.5 text-xs text-destructive"
        >
          <FiAlertCircle className="mt-0.5 size-3.5 shrink-0" />
          {message}
        </p>
      )}

      {(urls.length > 0 || pending.length > 0) && (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {urls.map((url, index) => (
            <li
              key={url}
              className="group relative aspect-[2/3] overflow-hidden rounded-xl border border-gold/30 bg-background/60"
            >
              <img
                src={url}
                alt={`Book photo ${index + 1}`}
                className="size-full object-cover"
              />

              {index === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-background">
                  Cover
                </span>
              )}

              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => remove(url)}
                className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-gold hover:text-background"
              >
                <FiX className="size-4" />
              </button>

              {index !== 0 && (
                <button
                  type="button"
                  onClick={() => makeCover(url)}
                  className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-full bg-background/85 py-1.5 text-xs opacity-0 backdrop-blur transition-all duration-300 hover:bg-gold hover:text-background focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <FiStar className="size-3.5" />
                  Make cover
                </button>
              )}
            </li>
          ))}

          {pending.map((item) => (
            <li
              key={item.id}
              className="relative aspect-[2/3] overflow-hidden rounded-xl border border-gold/30"
            >
              <img
                src={item.preview}
                alt=""
                className={cn(
                  "size-full object-cover",
                  item.error ? "opacity-30" : "opacity-60",
                )}
              />

              {item.error ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
                  <FiAlertCircle className="size-5 text-destructive" />
                  <p className="text-xs text-destructive">{item.error}</p>
                  <button
                    type="button"
                    onClick={() => dismiss(item.id)}
                    className="rounded-full border border-gold/40 px-3 py-1 text-xs transition-colors hover:bg-gold hover:text-background"
                  >
                    Dismiss
                  </button>
                </div>
              ) : (
                <div className="absolute inset-x-3 bottom-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-background/70">
                    <div
                      className="h-full rounded-full bg-gold transition-[width] duration-200"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-center text-[11px]">
                    {item.progress}%
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
