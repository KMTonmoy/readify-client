const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "";

export const MAX_IMAGES = 4;
export const MAX_FILE_MB = 5;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const isCloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

export function validateImageFile(file: File) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return `${file.name}: only JPG, PNG or WebP images are allowed.`;
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    return `${file.name}: must be smaller than ${MAX_FILE_MB} MB.`;
  }
  return null;
}

export function uploadImage(file: File, onProgress: (percent: number) => void) {
  return new Promise<string>((resolve, reject) => {
    if (!isCloudinaryConfigured) {
      reject(new Error("Cloudinary is not configured."));
      return;
    }

    const body = new FormData();
    body.append("file", file);
    body.append("upload_preset", UPLOAD_PRESET);

    const request = new XMLHttpRequest();
    request.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    );

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    request.onload = () => {
      try {
        const json = JSON.parse(request.responseText);
        if (request.status >= 200 && request.status < 300 && json.secure_url) {
          resolve(json.secure_url as string);
          return;
        }
        reject(new Error(json?.error?.message ?? "Upload failed."));
      } catch {
        reject(new Error("Upload failed."));
      }
    };

    request.onerror = () => reject(new Error("Network error during upload."));
    request.ontimeout = () => reject(new Error("Upload timed out."));
    request.timeout = 60000;

    request.send(body);
  });
}