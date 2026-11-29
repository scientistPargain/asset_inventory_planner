import type { User } from "@supabase/supabase-js";

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  emailRedirectTo?: string;
}

export interface IAuthClient {
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<{ needsVerification: boolean }>;
  verifySignupOtp: (email: string, token: string) => Promise<void>;
  verifySignupTokenHash: (tokenHash: string, type: "signup" | "email") => Promise<void>;
  exchangeCodeForSession: (code: string) => Promise<void>;
  resendSignupOtp: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  getUser: () => Promise<User | null>;
  onAuthStateChange: (callback: (user: User | null) => void) => () => void;
}
