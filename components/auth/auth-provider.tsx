"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { syncUser } from "@/lib/auth-api";
import type {
  Role,
  SocialHandler,
  SocialProvider,
  SubmitHandler,
} from "@/types/auth.types";

export type AuthUser = {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
};

export type RoleStatus = "idle" | "loading" | "ready" | "error";

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  role: Role | null;
  roleStatus: RoleStatus;
  refreshRole: () => Promise<void>;
  createUser: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
  logOut: () => Promise<void>;
  updateUserProfile: (name: string, photo?: string) => Promise<void>;
  submitAuth: SubmitHandler;
  socialAuth: SocialHandler;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const messages: Record<string, string> = {
  "auth/email-already-in-use":
    "This email is already registered. Try signing in instead.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/operation-not-allowed":
    "This sign-in method is not enabled in Firebase yet.",
  "auth/unauthorized-domain":
    "This domain is not authorized in Firebase. Add it under Authentication settings.",
  "auth/too-many-requests":
    "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed":
    "Network error. Check your connection and try again.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/cancelled-popup-request": "Sign-in was cancelled.",
  "auth/popup-blocked":
    "Your browser blocked the sign-in window. Allow pop-ups and try again.",
  "auth/account-exists-with-different-credential":
    "An account with this email already exists. Sign in with your original method.",
};

const fallback = "Something went wrong. Please try again.";

function toFriendly(error: unknown) {
  if (error instanceof FirebaseError) {
    return new Error(messages[error.code] ?? fallback);
  }
  if (error instanceof Error) return error;
  return new Error(fallback);
}

function toAuthUser(user: User | null): AuthUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    name: user.displayName ?? "",
    email: user.email ?? "",
    photoURL: user.photoURL ?? "",
  };
}

function createProvider(provider: SocialProvider) {
  if (provider === "google") return new GoogleAuthProvider();
  const facebook = new FacebookAuthProvider();
  facebook.addScope("email");
  return facebook;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role | null>(null);
  const [roleStatus, setRoleStatus] = useState<RoleStatus>("idle");
  const registering = useRef(false);

  const saveToDatabase = useCallback(async (current: User, name?: string) => {
    setRoleStatus("loading");
    try {
      const result = await syncUser(current, name);
      if (auth.currentUser?.uid !== current.uid) return;
      setRole(result?.user.role ?? "user");
      setRoleStatus("ready");
    } catch (error) {
      console.error("Could not sync user with the server:", error);
      if (auth.currentUser?.uid !== current.uid) return;
      setRoleStatus("error");
    }
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, (current) => {
        setUser(toAuthUser(current));
        setLoading(false);

        if (!current) {
          setRole(null);
          setRoleStatus("idle");
          return;
        }
        if (registering.current) return;
        void saveToDatabase(current);
      }),
    [saveToDatabase],
  );

  const refreshRole = useCallback(async () => {
    if (auth.currentUser) await saveToDatabase(auth.currentUser);
  }, [saveToDatabase]);

  const createUser = useCallback(
    async (name: string, email: string, password: string) => {
      registering.current = true;
      try {
        const { user: created } = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        await updateProfile(created, { displayName: name });
        setUser(toAuthUser(created));
        await saveToDatabase(created, name);
        router.push("/");
      } catch (error) {
        throw toFriendly(error);
      } finally {
        registering.current = false;
      }
    },
    [router, saveToDatabase],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        router.push("/");
      } catch (error) {
        throw toFriendly(error);
      }
    },
    [router],
  );

  const signInWithSocial = useCallback(
    async (provider: SocialProvider) => {
      try {
        await signInWithPopup(auth, createProvider(provider));
        router.push("/");
      } catch (error) {
        throw toFriendly(error);
      }
    },
    [router],
  );

  const signInWithGoogle = useCallback(
    () => signInWithSocial("google"),
    [signInWithSocial],
  );

  const signInWithFacebook = useCallback(
    () => signInWithSocial("facebook"),
    [signInWithSocial],
  );

  const logOut = useCallback(async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      throw toFriendly(error);
    }
  }, [router]);

  const updateUserProfile = useCallback(
    async (name: string, photo?: string) => {
      if (!auth.currentUser) return;
      try {
        await updateProfile(auth.currentUser, {
          displayName: name,
          ...(photo !== undefined && { photoURL: photo }),
        });
        setUser(toAuthUser(auth.currentUser));
      } catch (error) {
        throw toFriendly(error);
      }
    },
    [],
  );

  const submitAuth = useCallback<SubmitHandler>(
    (mode, values) =>
      mode === "register"
        ? createUser(values.name, values.email, values.password)
        : signIn(values.email, values.password),
    [createUser, signIn],
  );

  const socialAuth = useCallback<SocialHandler>(
    (provider) => signInWithSocial(provider),
    [signInWithSocial],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      role,
      roleStatus,
      refreshRole,
      createUser,
      signIn,
      signInWithGoogle,
      signInWithFacebook,
      logOut,
      updateUserProfile,
      submitAuth,
      socialAuth,
    }),
    [
      user,
      loading,
      role,
      roleStatus,
      refreshRole,
      createUser,
      signIn,
      signInWithGoogle,
      signInWithFacebook,
      logOut,
      updateUserProfile,
      submitAuth,
      socialAuth,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
