"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/api/auth/AuthClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authClient.signInWithPassword(email, password);
      toast.success("Signed in");
      router.push("/");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };
  const input = "h-10 rounded-md border border-input bg-background px-3 text-sm w-full";
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-heading text-3xl font-semibold">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">Use your account to access planner actions.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input className={input} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={loading} type="submit" className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">{loading ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">Need an account? <Link href="/signup" className="text-primary hover:underline">Create one</Link></p>
    </main>
  );
}
