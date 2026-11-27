import { supabase } from "@/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { IAuthClient } from "./IAuthClient";

export class AuthClient implements IAuthClient {
  async signInWithPassword(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async signUp(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async getUser(): Promise<User | null> {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user ?? null;
  }

  onAuthStateChange(callback: (user: User | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => callback(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }
}

export const authClient = new AuthClient();
