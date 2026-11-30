"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ClipboardList, FileText, LayoutDashboard, ListOrdered, LogIn, LogOut, Menu, Pencil, Shield, Warehouse, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/helpers/utils";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useShellState } from "@/components/shell-context";
import { ProfileModal } from "@/components/profile-modal";

const baseLinks = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/assets", label: "Inventory", icon: Warehouse },
  { href: "/plan", label: "Plan", icon: ListOrdered },
  { href: "/work-orders", label: "Work Orders", icon: ClipboardList },
  { href: "/report", label: "Report", icon: FileText },
];

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/assets": "Inventory",
  "/plan": "Plan",
  "/work-orders": "Work Orders",
  "/report": "Report",
  "/admin": "Admin",
};

function pageTitle(pathname: string) {
  if (titles[pathname]) return titles[pathname];
  if (pathname.startsWith("/assets/")) return "Asset Detail";
  return "";
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuth = ["/login", "/signup", "/verify-email"].includes(pathname);
  const { title, actions } = useShellState();
  const { user, loading, signOut } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  if (isAuth) {
    return <div className="min-h-screen bg-slate-100/80">{children}</div>;
  }

  const links = profile?.accessRole === "admin" ? [...baseLinks, { href: "/admin", label: "Admin", icon: Shield }] : baseLinks;
  const name = profile?.fullName || (user?.user_metadata?.full_name as string | undefined) || "Account";
  const avatar = profile?.avatarUrl;
  const heading = title || pageTitle(pathname);

  const sidebar = (
    <aside className="flex h-full w-[240px] flex-col border-r border-slate-200 bg-white">
      <div className="flex h-14 items-center gap-3 border-b border-slate-200 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4.5 13H11l-1 9 9.5-11H13z"/></svg>
        </div>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-semibold tracking-tight text-slate-900">Asset Inventory Planner</div>
          <div className="truncate text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">Grid Assets</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors", active ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}>
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        {!loading && user ? (
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen((v) => !v)} className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-slate-50">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                {avatar ? <img src={avatar} alt={name} className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-500">{(name || user.email || "?").slice(0, 1).toUpperCase()}</span>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-slate-900">{name}</div>
                <div className="truncate text-xs text-slate-500 capitalize">{profile?.accessRole || "member"}</div>
              </div>
            </button>
            {menuOpen && (
              <div className="absolute bottom-full left-0 mb-2 w-full rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                <button onClick={() => { setMenuOpen(false); setProfileOpen(true); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"><Pencil className="h-4 w-4" />Profile</button>
                <button onClick={async () => { await signOut(); setMenuOpen(false); toast.success("Signed out"); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"><LogOut className="h-4 w-4" />Sign out</button>
              </div>
            )}
          </div>
        ) : !loading ? (
          <Link href="/login" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"><LogIn className="h-4 w-4" />Sign in</Link>
        ) : null}
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-100/80 print:bg-white">
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex print:hidden">{sidebar}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <div className="absolute inset-0 bg-slate-900/30" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex">
            {sidebar}
            <button onClick={() => setMobileOpen(false)} className="absolute right-[-44px] top-3 rounded-md bg-white p-2 text-slate-600 shadow"><X className="h-5 w-5" /></button>
          </div>
        </div>
      )}

      <div className="lg:pl-[240px] print:pl-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 print:hidden">
          <button onClick={() => setMobileOpen(true)} className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-slate-900">{heading}</div>
          </div>
          <div className="flex items-center gap-2">{actions}</div>
        </header>
        <div className="min-h-[calc(100vh-56px)]">{children}</div>
      </div>
      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
