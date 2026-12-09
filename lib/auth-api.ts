import type { User } from "firebase/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";

const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 8000;

export const isBackendEnabled = Boolean(API_URL);

export type DbUser = {
  _id: string;
  name: string;
  email: string;
  photoURL: string;
  role: "user" | "admin";
  isVerified: boolean;
  createdAt: string;
};

export type SyncResult = {
  user: DbUser;
  created: boolean;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const pending = new Map<string, Promise<SyncResult | null>>();

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function post<T>(path: string, body: unknown) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      typeof json.message === "string" ? json.message : "Request failed.",
      response.status,
    );
  }

  return json.data as T;
}

function shouldRetry(error: unknown) {
  if (!(error instanceof ApiError)) return true;
  return error.status === 408 || error.status === 429 || error.status >= 500;
}

export function syncUser(user: User, name?: string) {
  if (!isBackendEnabled || !user.email) return Promise.resolve(null);

  const payload = {
    email: user.email,
    name: name || user.displayName || "",
    photoURL: user.photoURL || "",
  };

  const active = pending.get(user.uid);
  if (active) return active;

  const task = (async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        return await post<SyncResult>("/api/auth/sync", payload);
      } catch (error) {
        lastError = error;
        if (!shouldRetry(error) || attempt === MAX_ATTEMPTS - 1) break;
        await wait(400 * 2 ** attempt);
      }
    }
    throw lastError;
  })().finally(() => {
    pending.delete(user.uid);
  });

  pending.set(user.uid, task);
  return task;
}