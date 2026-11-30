"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ClipboardList, FileText, LayoutDashboard, ListOrdered, LogIn, LogOut, Pencil, Shield, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/helpers/utils";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

const baseLinks = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/assets", label: "Inventory", icon: Warehouse },
  { href: "/plan", label: "Plan", icon: ListOrdered },
  { href: "/work-orders", label: "Work Orders", icon: ClipboardList },
  { href: "/plan?report=1", label: "Report", icon: FileText },
];

export function Nav() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const name = profile?.fullName || (user?.user_metadata?.full_name as string | undefined) || "Account";
  const avatar = profile?.avatarUrl;
  const links = profile?.accessRole === "admin" ? [...baseLinks, { href: "/admin", label: "Admin", icon: Shield }] : baseLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4.5 13H11l-1 9 9.5-11H13z"/></svg>
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-foreground">Grid Assets</span>
              <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-500 sm:inline-flex">Demo</span>
            </div>
            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Substation maintenance &amp; replacement</div>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <nav className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return <Link key={href} href={href} className={cn("relative flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors", active ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900")}>{active && <span className="absolute bottom-1 left-3 right-3 h-0.5 rounded-full bg-primary/70" />}<Icon className="h-4 w-4" /><span className="hidden sm:inline">{label}</span></Link>;
            })}
          </nav>
          {!loading && (user ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setOpen((v) => !v)} className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border bg-muted/40 ring-offset-background transition hover:ring-2 hover:ring-primary/30" aria-label="Open profile menu">
                {avatar ? <img src={avatar} alt={name} className="h-full w-full object-cover" /> : <span className="text-xs font-semibold text-muted-foreground">{(name || user.email || "?").slice(0, 1).toUpperCase()}</span>}
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-border/70 bg-card/95 p-4 shadow-xl backdrop-blur">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-full border border-border bg-muted/40">{avatar ? <img src={avatar} alt={name} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-muted-foreground">{(name || "?").slice(0, 1).toUpperCase()}</div>}</div>
                    <div className="min-w-0"><div className="truncate font-medium text-foreground">{name}</div><div className="truncate text-xs text-muted-foreground">{user.email}</div></div>
                  </div>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between gap-3"><span className="text-muted-foreground">Title</span><span className="truncate text-foreground">{profile?.role || "—"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-muted-foreground">Access</span><span className="truncate text-foreground capitalize">{profile?.accessRole || "member"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-muted-foreground">Organization</span><span className="truncate text-foreground">{profile?.organization || "—"}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-muted-foreground">Phone</span><span className="truncate text-foreground">{profile?.phone || "—"}</span></div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link href="/profile" onClick={() => setOpen(false)} className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground"><Pencil className="h-3.5 w-3.5" />Edit</Link>
                    <button onClick={async () => { await signOut(); setOpen(false); toast.success("Signed out"); }} className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md border text-sm font-medium text-muted-foreground hover:bg-muted"><LogOut className="h-3.5 w-3.5" />Sign out</button>
                  </div>
                </div>
              )}
            </div>
          ) : <Link href="/login" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"><LogIn className="h-4 w-4" /><span className="hidden sm:inline">Sign in</span></Link>)}
        </div>
      </div>
    </header>
  );
}
