"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/api/auth/AuthClient";
import { profilesClient } from "@/api/profiles/ProfilesClient";
import { Skeleton } from "@/components/ui/skeleton";

const PENDING_PROFILE_KEY = "pending_profile";
const input = "h-10 rounded-md border border-input bg-background px-3 text-sm w-full";

async function ensureProfile(emailFallback: string) {
  const user = await authClient.getUser();
  const pending = localStorage.getItem(PENDING_PROFILE_KEY) ?? sessionStorage.getItem(PENDING_PROFILE_KEY);
  if (user) {
    const p = pending ? JSON.parse(pending) as { fullName: string; email: string; phone: string; organization: string; role: string } : null;
    await profilesClient.upsertProfile({
      id: user.id,
      email: user.email ?? emailFallback,
      fullName: p?.fullName ?? (user.user_metadata?.full_name as string | undefined) ?? "",
      phone: p?.phone ?? "",
      organization: p?.organization ?? "",
      role: p?.role ?? "",
      avatarUrl: "",
    });
  }
  localStorage.removeItem(PENDING_PROFILE_KEY);
  sessionStorage.removeItem(PENDING_PROFILE_KEY);
}

function VerifyEmailContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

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
      await ensureProfile(params.get("email") ?? "");
      toast.success("Email verified. Welcome!");
      router.push("/profile");
    };
    run().catch((err) => toast.error(err instanceof Error ? err.message : "Verification failed")).finally(() => setLoading(false));
  }, [params, router]);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !otp.trim()) return toast.error("Email and OTP are required.");
    setLoading(true);
    try {
      await authClient.verifySignupOtp(email.trim(), otp.trim());
      await ensureProfile(email.trim());
      toast.success("Email verified. Welcome!");
      router.push("/profile");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!email.trim()) return toast.error("Enter your email first.");
    try {
      await authClient.resendSignupOtp(email.trim());
      toast.success("OTP resent.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not resend OTP");
    }
  };

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-heading text-3xl font-semibold">Verify email</h1>
      <p className="mt-2 text-sm text-muted-foreground">Enter the OTP sent to your email, or use the confirmation link from that email.</p>
      <form onSubmit={verify} className="mt-6 space-y-3">
        <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} placeholder="OTP code" value={otp} onChange={(e) => setOtp(e.target.value)} />
        <button disabled={loading} type="submit" className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">{loading ? "Verifying..." : "Verify email"}</button>
      </form>
      <button onClick={resend} className="mt-3 text-sm text-primary hover:underline">Resend OTP</button>
    </main>
  );
}

export default function VerifyEmailPage() {
  return <Suspense fallback={<main className="mx-auto max-w-md px-6 py-16 space-y-3"><Skeleton className="h-10 w-48" /><Skeleton className="h-4 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></main>}><VerifyEmailContent /></Suspense>;
}
