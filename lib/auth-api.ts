import type { User } from "firebase/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";

const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 8000;

export const isBackendEnabled = Boolean(API_URL);

export type DbUser = {
  id: string;
  firebaseUid: string;
  email: string;
  name: string;
  photoURL: string;
  role: "user" | "admin";
  providers: string[];
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string;
};

export type SyncResponse = {
  user: DbUser;
  created: boolean;
  relinked?: boolean;
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const pending = new Map<string, Promise<SyncResponse | null>>();

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function request<T>(
  method: "GET" | "POST",
  path: string,
  token: string,
  body?: unknown,
) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      typeof data.message === "string" ? data.message : "Request failed.",
      response.status,
      typeof data.code === "string" ? data.code : undefined,
    );
  }

  return data as T;
}

function shouldRetry(error: unknown) {
  if (!(error instanceof ApiError)) return true;
  return (
    error.status === 401 ||
    error.status === 408 ||
    error.status === 429 ||
    error.status >= 500
  );
}

async function withRetry<T>(user: User, run: (token: string) => Promise<T>) {
  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      const token = await user.getIdToken(attempt > 0);
      return await run(token);
    } catch (error) {
      lastError = error;
      if (!shouldRetry(error) || attempt === MAX_ATTEMPTS - 1) break;
      await wait(400 * 2 ** attempt);
    }
  }

  throw lastError;
}

export function syncUser(user: User, name?: string) {
  if (!isBackendEnabled) return Promise.resolve(null);

  const active = pending.get(user.uid);
  if (active) return active;

  const task = withRetry(user, (token) =>
    request<SyncResponse>("POST", "/api/auth/sync", token, { name }),
  ).finally(() => {
    pending.delete(user.uid);
  });

  pending.set(user.uid, task);
  return task;
}

export function fetchMe(user: User) {
  if (!isBackendEnabled) return Promise.resolve(null);

  return withRetry(user, (token) =>
    request<{ user: DbUser }>("GET", "/api/auth/me", token),
  );
}
