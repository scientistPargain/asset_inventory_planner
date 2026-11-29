"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, FileText, LayoutDashboard, ListOrdered, LogIn, LogOut, User, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/helpers/utils";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/assets", label: "Inventory", icon: Warehouse },
  { href: "/plan", label: "Plan", icon: ListOrdered },
  { href: "/work-orders", label: "Work Orders", icon: ClipboardList },
  { href: "/report", label: "Report", icon: FileText },
];

export function Nav() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  return (
    <header className="border-b border-border/70 bg-card/80 backdrop-blur-sm sticky top-0 z-40">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground font-heading text-sm font-semibold">AI</div>
          <div className="leading-tight"><div className="font-heading text-lg font-semibold tracking-tight text-foreground">Asset Inventory Planner</div><div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Substation maintenance &amp; replacement</div></div>
        </Link>
        <div className="flex items-center gap-2">
          <nav className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return <Link key={href} href={href} className={cn("flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors", active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}><Icon className="h-4 w-4" /><span className="hidden sm:inline">{label}</span></Link>;
            })}
          </nav>
          {!loading && (user ? <><Link href="/profile" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"><User className="h-4 w-4" /><span className="hidden sm:inline">Profile</span></Link><button onClick={async () => { await signOut(); toast.success("Signed out"); }} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button></> : <Link href="/login" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"><LogIn className="h-4 w-4" /><span className="hidden sm:inline">Sign in</span></Link>)}
        </div>
      </div>
    </header>
  );
}


