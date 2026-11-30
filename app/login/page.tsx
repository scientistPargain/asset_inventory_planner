"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/api/auth/AuthClient";
import { profilesClient } from "@/api/profiles/ProfilesClient";
import { Skeleton } from "@/components/ui/skeleton";

const input = "h-10 rounded-md border border-input bg-background px-3 text-sm w-full";
const PENDING_PROFILE_KEY = "pending_profile";

async function ensureProfile(emailFallback: string) {
  const user = await authClient.getUser();
  const pending = localStorage.getItem(PENDING_PROFILE_KEY) ?? sessionStorage.getItem(PENDING_PROFILE_KEY);
  if (user) {
    const p = pending ? JSON.parse(pending) as { fullName: string; email: string; phone: string; organization: string; role: string } : null;
    await profilesClient.upsertProfile({ id: user.id, email: user.email ?? emailFallback, fullName: p?.fullName ?? (user.user_metadata?.full_name as string | undefined) ?? "", phone: p?.phone ?? "", organization: p?.organization ?? "", role: p?.role ?? "", avatarUrl: "" });
  }
  localStorage.removeItem(PENDING_PROFILE_KEY);
  sessionStorage.removeItem(PENDING_PROFILE_KEY);
}

function AuthContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">(params.get("mode") === "signup" ? "signup" : "login");
  const [loading, setLoading] = useState(false);
  const [verifyMode, setVerifyMode] = useState(params.get("verify") === "1" || !!params.get("token_hash") || !!params.get("code"));
  const [otp, setOtp] = useState("");
  const [form, setForm] = useState({ fullName: "", email: params.get("email") ?? "", phone: "", organization: "", role: "", password: "", confirmPassword: "" });
  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const tokenHash = params.get("token_hash");
    const type = params.get("type");
    const code = params.get("code");
    if (!tokenHash && !code) return;
    setLoading(true);
    const run = async () => {
      if (tokenHash && (type === "signup" || type === "email")) await authClient.verifySignupTokenHash(tokenHash, type);
      else if (code) await authClient.exchangeCodeForSession(code);
      else return;
      await ensureProfile(params.get("email") ?? form.email);
      toast.success("Email verified. Welcome!");
      router.push("/");
    };
    run().catch((err) => toast.error(err instanceof Error ? err.message : "Verification failed")).finally(() => setLoading(false));
  }, [params, router]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authClient.signInWithPassword(form.email, form.password);
      toast.success("Signed in");
      router.push("/");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Authentication failed"); }
    finally { setLoading(false); }
  };

  const submitSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.password) return toast.error("Name, email, and password are required.");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters.");
    if (form.password !== form.confirmPassword) return toast.error("Passwords do not match.");
    setLoading(true);
    try {
      const { needsVerification } = await authClient.signUp({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password, emailRedirectTo: `${window.location.origin}/login` });
      const pending = { fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), organization: form.organization.trim(), role: form.role.trim() };
      if (!needsVerification) {
        const user = await authClient.getUser();
        if (user) await profilesClient.upsertProfile({ id: user.id, ...pending, email: user.email ?? pending.email, avatarUrl: "" });
        toast.success("Account created.");
        router.push("/");
        return;
      }
      localStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify(pending));
      toast.success("Account created. Enter the OTP sent to your email.");
      setVerifyMode(true);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Signup failed"); }
    finally { setLoading(false); }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !otp.trim()) return toast.error("Email and OTP are required.");
    setLoading(true);
    try {
      await authClient.verifySignupOtp(form.email.trim(), otp.trim());
      await ensureProfile(form.email.trim());
      toast.success("Email verified. Welcome!");
      router.push("/");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Verification failed"); }
    finally { setLoading(false); }
  };

  const resend = async () => {
    if (!form.email.trim()) return toast.error("Enter your email first.");
    try { await authClient.resendSignupOtp(form.email.trim()); toast.success("OTP resent."); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Could not resend OTP"); }
  };

  if (verifyMode) {
    return (
      <main className="mx-auto max-w-md px-6 py-16">
        <h1 className="font-heading text-3xl font-semibold">Verify email</h1>
        <p className="mt-2 text-sm text-muted-foreground">Enter the OTP sent to your email, or use the confirmation link from that email.</p>
        <form onSubmit={verify} className="mt-6 space-y-3">
          <input className={input} type="email" placeholder="Email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <input className={input} placeholder="OTP code" value={otp} onChange={(e) => setOtp(e.target.value)} />
          <button disabled={loading} type="submit" className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">{loading ? "Verifying..." : "Verify email"}</button>
        </form>
        <div className="mt-3 flex items-center justify-between text-sm"><button onClick={resend} className="text-primary hover:underline">Resend OTP</button><button onClick={() => { setVerifyMode(false); setMode("signup"); }} className="text-muted-foreground hover:underline">Back to sign up</button></div>
      </main>
    );
  }

  if (mode === "signup") {
    return (
      <main className="mx-auto max-w-lg px-6 py-16">
        <h1 className="font-heading text-3xl font-semibold">Create account</h1>
        <p className="mt-2 text-sm text-muted-foreground">Set up your planner profile and verify your email.</p>
        <form onSubmit={submitSignup} className="mt-6 space-y-3">
          <input className={input} placeholder="Full name *" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
          <input className={input} type="email" placeholder="Email *" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={input} placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            <input className={input} placeholder="Organization" value={form.organization} onChange={(e) => set("organization", e.target.value)} />
          </div>
          <input className={input} placeholder="Job title" value={form.role} onChange={(e) => set("role", e.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={input} type="password" placeholder="Password *" value={form.password} onChange={(e) => set("password", e.target.value)} />
            <input className={input} type="password" placeholder="Confirm password *" value={form.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} />
          </div>
          <button disabled={loading} type="submit" className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">{loading ? "Creating account..." : "Create account"}</button>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">Already have an account? <button onClick={() => setMode("login")} className="text-primary hover:underline">Sign in</button></p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-heading text-3xl font-semibold">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">Use your account to access planner actions.</p>
      <form onSubmit={submitLogin} className="mt-6 space-y-3">
        <input className={input} placeholder="Email" value={form.email} onChange={(e) => set("email", e.target.value)} />
        <input className={input} type="password" placeholder="Password" value={form.password} onChange={(e) => set("password", e.target.value)} />
        <button disabled={loading} type="submit" className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">{loading ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">Need an account? <button onClick={() => setMode("signup")} className="text-primary hover:underline">Create one</button></p>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<main className="mx-auto max-w-md px-6 py-16 space-y-3"><Skeleton className="h-10 w-48" /><Skeleton className="h-4 w-full" /><Skeleton className="h-10 w-full" /></main>}><AuthContent /></Suspense>;
}
