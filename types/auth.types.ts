export type AuthMode = "login" | "register";

export type SocialProvider = "google" | "facebook";

export type AuthValues = {
  name: string;
  email: string;
  password: string;
};

export type SubmitHandler = (
  mode: AuthMode,
  values: AuthValues,
) => Promise<void>;

export type SocialHandler = (provider: SocialProvider) => Promise<void>;

export type FieldErrors = Partial<
  Record<"name" | "email" | "password" | "confirm" | "terms", string>
>;

export type AuthModalProps = {
  open: boolean;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onSubmit?: SubmitHandler;
  onSocialLogin?: SocialHandler;
};
export type Role = "user" | "admin";