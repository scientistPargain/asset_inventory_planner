import type { User } from "@supabase/supabase-js";

export interface IAuthClient {
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  getUser: () => Promise<User | null>;
  onAuthStateChange: (callback: (user: User | null) => void) => () => void;
}
