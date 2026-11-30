"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUpsertProfile } from "@/hooks/useProfile";
import { ImageUpload } from "@/components/image-upload";

const input = "h-10 rounded-md border border-input bg-background px-3 text-sm w-full";

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const upsert = useUpsertProfile(user?.id);
  const [form, setForm] = useState({ fullName: "", phone: "", organization: "", role: "", avatarUrl: "" });
  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (profile) setForm({ fullName: profile.fullName, phone: profile.phone, organization: profile.organization, role: profile.role, avatarUrl: profile.avatarUrl });
    else if (user) setForm((p) => ({ ...p, fullName: (user.user_metadata?.full_name as string | undefined) ?? p.fullName }));
  }, [profile, user]);

  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsert.mutateAsync({ id: user.id, email: user.email ?? "", fullName: form.fullName.trim(), phone: form.phone.trim(), organization: form.organization.trim(), role: form.role.trim(), avatarUrl: form.avatarUrl.trim() });
      toast.success("Profile saved");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile");
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl max-h-[90vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div><h2 className="text-lg font-semibold text-slate-950">Your profile</h2><p className="text-sm text-muted-foreground">Keep your details current for work orders and assignments.</p></div>
          <button onClick={onClose} className="rounded-md p-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid gap-6 p-6 lg:grid-cols-[220px_1fr]">
          <section className="space-y-4">
            <ImageUpload folder={`profiles/${user.id}`} value={form.avatarUrl ? [form.avatarUrl] : []} onChange={(urls) => set("avatarUrl", urls[0] ?? "")} max={1} variant="avatar" label="Profile photo" />
            <div className="space-y-2 text-sm border-t border-slate-200 pt-4">
              <div><div className="text-muted-foreground">Email</div><div className="font-medium break-all">{user.email}</div></div>
              <div><div className="text-muted-foreground">Access role</div><div className="font-medium capitalize">{profile?.accessRole ?? "member"}</div></div>
            </div>
          </section>
          <form onSubmit={save} className="space-y-4">
            <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Full name</span><input className={input} value={form.fullName} onChange={(e) => set("fullName", e.target.value)} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Phone</span><input className={input} value={form.phone} onChange={(e) => set("phone", e.target.value)} /></label>
              <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Organization</span><input className={input} value={form.organization} onChange={(e) => set("organization", e.target.value)} /></label>
            </div>
            <label className="block space-y-1.5 text-sm"><span className="text-muted-foreground">Job title</span><input className={input} value={form.role} onChange={(e) => set("role", e.target.value)} /></label>
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="h-10 rounded-md border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button><button disabled={upsert.isPending} type="submit" className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">{upsert.isPending ? "Saving..." : "Save changes"}</button></div>
          </form>
        </div>
      </div>
    </div>
  );
}
