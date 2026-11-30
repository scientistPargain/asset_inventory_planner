"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUpsertProfile } from "@/hooks/useProfile";
import { ImageUpload } from "@/components/image-upload";
import { Skeleton } from "@/components/ui/skeleton";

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

  if (authLoading || isLoading) return <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 space-y-6"><Skeleton className="h-5 w-24" /><Skeleton className="h-10 w-64" /><div className="grid gap-6 lg:grid-cols-[280px_1fr]"><Skeleton className="h-80 rounded-2xl" /><Skeleton className="h-80 rounded-2xl" /></div></main>;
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
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">Account</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Your profile</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">Keep your details current so work orders, assignments, and reports show the right person.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
          <ImageUpload folder={`profiles/${user.id}`} value={form.avatarUrl ? [form.avatarUrl] : []} onChange={(urls) => set("avatarUrl", urls[0] ?? "")} max={1} variant="avatar" label="Profile photo" />
          <div className="mt-6 space-y-3 border-t border-border/60 pt-5 text-sm">
            <div><div className="text-muted-foreground">Email</div><div className="font-medium break-all">{user.email}</div></div>
            <div><div className="text-muted-foreground">Organization</div><div className="font-medium">{form.organization || "Add your organization"}</div></div>
            <div><div className="text-muted-foreground">Job title</div><div className="font-medium">{form.role || "Add your job title"}</div></div>
            <div><div className="text-muted-foreground">Access role</div><div className="font-medium capitalize">{profile?.accessRole ?? "member"}</div></div>
          </div>
        </section>
        <section className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
          <div className="mb-5"><h2 className="text-lg font-semibold">Personal details</h2><p className="text-sm text-muted-foreground">This information appears in your profile preview.</p></div>
          <form onSubmit={save} className="space-y-4">
            <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Full name</span><input className={input} placeholder="Full name" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} /></label>
            <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Email</span><input className={input} value={user.email ?? ""} disabled /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Phone</span><input className={input} placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></label>
              <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Organization</span><input className={input} placeholder="Organization" value={form.organization} onChange={(e) => set("organization", e.target.value)} /></label>
            </div>
            <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Job title</span><input className={input} placeholder="Job title" value={form.role} onChange={(e) => set("role", e.target.value)} /></label>
            <div className="flex justify-end pt-2"><button disabled={upsert.isPending} type="submit" className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">{upsert.isPending ? "Saving..." : "Save changes"}</button></div>
          </form>
        </section>
      </div>
    </main>
  );
}
