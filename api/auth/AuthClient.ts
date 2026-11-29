import { supabase } from "@/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { IAuthClient, SignUpInput } from "./IAuthClient";

export class AuthClient implements IAuthClient {
  async signInWithPassword(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async signUp(input: SignUpInput): Promise<{ needsVerification: boolean }> {
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: { data: { full_name: input.fullName }, emailRedirectTo: input.emailRedirectTo },
    });
    if (error) throw error;
    return { needsVerification: !data.session };
  }

  async verifySignupOtp(email: string, token: string): Promise<void> {
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "signup" });
    if (error) throw error;
  }

  async verifySignupTokenHash(tokenHash: string, type: "signup" | "email"): Promise<void> {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) throw error;
  }

  async exchangeCodeForSession(code: string): Promise<void> {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
  }

  async resendSignupOtp(email: string): Promise<void> {
    const { error } = await supabase.auth.resend({ type: "signup", email });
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
