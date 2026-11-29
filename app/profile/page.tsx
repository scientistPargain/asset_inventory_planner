"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUpsertProfile } from "@/hooks/useProfile";
import { ImageUpload } from "@/components/image-upload";

const input = "h-10 rounded-md border border-input bg-background px-3 text-sm w-full";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { data: profile, isLoading } = useProfile(user?.id);
  const upsert = useUpsertProfile(user?.id);
  const [form, setForm] = useState({ fullName: "", phone: "", organization: "", role: "", avatarUrl: "" });
  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (profile) setForm({ fullName: profile.fullName, phone: profile.phone, organization: profile.organization, role: profile.role, avatarUrl: profile.avatarUrl });
    else if (user) setForm((p) => ({ ...p, fullName: (user.user_metadata?.full_name as string | undefined) ?? p.fullName }));
  }, [profile, user]);

  if (authLoading || isLoading) return <main className="mx-auto max-w-lg px-4 py-16 text-sm text-muted-foreground">Loading profile...</main>;
  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsert.mutateAsync({ id: user.id, email: user.email ?? "", fullName: form.fullName.trim(), phone: form.phone.trim(), organization: form.organization.trim(), role: form.role.trim(), avatarUrl: form.avatarUrl.trim() });
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile");
    }
  };

  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-heading text-3xl font-semibold">Profile</h1>
      <p className="mt-2 text-sm text-muted-foreground">Manage your account details.</p>
      <div className="mt-6 flex items-center gap-4">
        {form.avatarUrl ? <img src={form.avatarUrl} alt="Profile" className="h-20 w-20 rounded-full border border-border object-cover" /> : <div className="flex h-20 w-20 items-center justify-center rounded-full border border-border bg-muted text-xl font-semibold text-muted-foreground">{(form.fullName || user.email || "?").slice(0, 1).toUpperCase()}</div>}
        <div className="text-sm"><div className="font-medium">{form.fullName || "Your name"}</div><div className="text-muted-foreground">{user.email}</div></div>
      </div>
      <form onSubmit={save} className="mt-6 space-y-3">
        <ImageUpload folder={`profiles/${user.id}`} value={form.avatarUrl} onChange={(url) => set("avatarUrl", url)} label="Upload profile photo" previewClassName="h-20 w-20 rounded-full object-cover border border-border/60" />
        <input className={input} placeholder="Full name" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
        <input className={input} placeholder="Email" value={user.email ?? ""} disabled />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className={input} placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          <input className={input} placeholder="Organization" value={form.organization} onChange={(e) => set("organization", e.target.value)} />
        </div>
        <input className={input} placeholder="Role / title" value={form.role} onChange={(e) => set("role", e.target.value)} />
        <button disabled={upsert.isPending} type="submit" className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-50">{upsert.isPending ? "Saving..." : "Save profile"}</button>
      </form>
    </main>
  );
}
