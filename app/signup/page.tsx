"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/api/auth/AuthClient";
import { profilesClient } from "@/api/profiles/ProfilesClient";

const input = "h-10 rounded-md border border-input bg-background px-3 text-sm w-full";
const PENDING_PROFILE_KEY = "pending_profile";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", organization: "", role: "", password: "", confirmPassword: "" });
  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.password) return toast.error("Name, email, and password are required.");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters.");
    if (form.password !== form.confirmPassword) return toast.error("Passwords do not match.");
    setLoading(true);
    try {
      const { needsVerification } = await authClient.signUp({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password, emailRedirectTo: `${window.location.origin}/verify-email` });
      const pending = { fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), organization: form.organization.trim(), role: form.role.trim() };
      if (!needsVerification) {
        const user = await authClient.getUser();
        if (user) await profilesClient.upsertProfile({ id: user.id, ...pending, email: user.email ?? pending.email, avatarUrl: "" });
        toast.success("Account created.");
        router.push("/profile");
        return;
      }
      sessionStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify(pending));
      toast.success("Account created. Enter the OTP sent to your email.");
      router.push(`/verify-email?email=${encodeURIComponent(form.email.trim())}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-heading text-3xl font-semibold">Create account</h1>
      <p className="mt-2 text-sm text-muted-foreground">Set up your planner profile and verify your email.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input className={input} placeholder="Full name *" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
        <input className={input} type="email" placeholder="Email *" value={form.email} onChange={(e) => set("email", e.target.value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className={input} placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          <input className={input} placeholder="Organization" value={form.organization} onChange={(e) => set("organization", e.target.value)} />
        </div>
        <input className={input} placeholder="Role / title" value={form.role} onChange={(e) => set("role", e.target.value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className={input} type="password" placeholder="Password *" value={form.password} onChange={(e) => set("password", e.target.value)} />
          <input className={input} type="password" placeholder="Confirm password *" value={form.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} />
        </div>
        <button disabled={loading} type="submit" className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">Already have an account? <Link href="/login" className="text-primary hover:underline">Sign in</Link></p>
    </main>
  );
}
