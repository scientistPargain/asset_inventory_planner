"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/api/auth/AuthClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (mode: "signin" | "signup") => {
    setLoading(true);
    try {
      if (mode === "signin") await authClient.signInWithPassword(email, password);
      else await authClient.signUp(email, password);
      toast.success(mode === "signin" ? "Signed in" : "Account created. Check email if confirmation is required.");
      router.push("/");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };
  const input = "h-10 rounded-md border border-input bg-background px-3 text-sm w-full";
  return <main className="mx-auto max-w-md px-4 py-16"><h1 className="font-heading text-3xl font-semibold">Sign in</h1><p className="mt-2 text-sm text-muted-foreground">Use Supabase Auth to access planner actions.</p>
    <div className="mt-6 space-y-3"><input className={input} placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} /><input className={input} type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} />
      <div className="flex gap-2"><button disabled={loading} onClick={()=>submit("signin")} className="h-10 flex-1 rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">Sign in</button><button disabled={loading} onClick={()=>submit("signup")} className="h-10 flex-1 rounded-md border text-sm font-medium disabled:opacity-50">Sign up</button></div>
    </div></main>;
}
