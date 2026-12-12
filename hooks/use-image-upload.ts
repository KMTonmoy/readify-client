"use client";

import { MAX_IMAGES, uploadImage, validateImageFile } from "@/lib/cloudinary";
import { useCallback, useEffect, useRef, useState } from "react";

export type PendingImage = {
  id: string;
  preview: string;
  progress: number;
  error?: string;
};

export function useImageUpload(max: number = MAX_IMAGES) {
  const [urls, setUrls] = useState<string[]>([]);
  const [pending, setPending] = useState<PendingImage[]>([]);
  const [notice, setNotice] = useState("");
  const previews = useRef(new Set<string>());

  const uploading = pending.filter((item) => !item.error).length;
  const slots = Math.max(max - urls.length - uploading, 0);

  useEffect(() => {
    const active = previews.current;
    return () => {
      active.forEach((preview) => URL.revokeObjectURL(preview));
      active.clear();
    };
  }, []);

  const releasePreview = useCallback((preview: string) => {
    URL.revokeObjectURL(preview);
    previews.current.delete(preview);
  }, []);

  const upload = useCallback(
    async (file: File) => {
      const id = crypto.randomUUID();
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);

      setPending((current) => [...current, { id, preview, progress: 0 }]);

      try {
        const url = await uploadImage(file, (progress) =>
          setPending((current) =>
            current.map((item) =>
              item.id === id ? { ...item, progress } : item,
            ),
          ),
        );
        setUrls((current) =>
          current.length >= max || current.includes(url)
            ? current
            : [...current, url],
        );
        setPending((current) => current.filter((item) => item.id !== id));
        releasePreview(preview);
      } catch (caught) {
        const message =
          caught instanceof Error ? caught.message : "Upload failed.";
        setPending((current) =>
          current.map((item) =>
            item.id === id ? { ...item, error: message } : item,
          ),
        );
      }
    },
    [max, releasePreview],
  );

  const addFiles = useCallback(
    (list: FileList | File[] | null) => {
      if (!list || list.length === 0) return;
      setNotice("");

      const problems: string[] = [];
      const valid: File[] = [];

      Array.from(list).forEach((file) => {
        const problem = validateImageFile(file);
        if (problem) problems.push(problem);
        else valid.push(file);
      });

      if (valid.length > slots) {
        problems.push(
          slots === 0
            ? `You can add up to ${max} photos.`
            : `Only ${slots} more photo${slots === 1 ? "" : "s"} can be added.`,
        );
      }

      if (problems.length > 0) setNotice(problems.join(" "));
      valid.slice(0, slots).forEach((file) => void upload(file));
    },
    [max, slots, upload],
  );

  const remove = useCallback((url: string) => {
    setUrls((current) => current.filter((item) => item !== url));
  }, []);

  const makeCover = useCallback((url: string) => {
    setUrls((current) => [url, ...current.filter((item) => item !== url)]);
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      setPending((current) => {
        const target = current.find((item) => item.id === id);
        if (target) releasePreview(target.preview);
        return current.filter((item) => item.id !== id);
      });
    },
    [releasePreview],
  );

  const reset = useCallback(() => {
    previews.current.forEach((preview) => URL.revokeObjectURL(preview));
    previews.current.clear();
    setUrls([]);
    setPending([]);
    setNotice("");
  }, []);

  return {
    urls,
    pending,
    notice,
    max,
    slots,
    uploading,
    isUploading: uploading > 0,
    count: urls.length,
    addFiles,
    remove,
    makeCover,
    dismiss,
    reset,
  };
}

export type ImageUploadState = ReturnType<typeof useImageUpload>;
