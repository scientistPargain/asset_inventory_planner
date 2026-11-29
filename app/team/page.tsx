"use client";

import { Shield, Users } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/hooks/useAdmin";
import { useProfiles, useUpdateAccessRole } from "@/hooks/useProfile";

export default function TeamPage() {
  const { isAdmin, loading } = useAdmin();
  const { data: profiles, isLoading } = useProfiles();
  const updateRole = useUpdateAccessRole();

  if (loading) return <main className="mx-auto max-w-5xl px-4 py-10"><Skeleton className="h-40 w-full" /></main>;
  if (!isAdmin) return <main className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted-foreground">You must be an admin to view team management.</main>;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6"><p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Team</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Users & access</h1><p className="mt-2 text-sm text-muted-foreground">Manage who can modify assets, markers, work orders, and plans.</p></div>
      <Card className="border-border/70">
        <CardHeader><CardTitle className="flex items-center gap-2 text-xl"><Users className="h-5 w-5" />Team members</CardTitle><CardDescription>{profiles?.length ?? 0} profile(s)</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Organization</TableHead><TableHead>Role</TableHead><TableHead>Access</TableHead></TableRow></TableHeader>
            <TableBody>
              {isLoading && Array.from({length:4}).map((_,i)=><TableRow key={i}>{Array.from({length:5}).map((__,j)=><TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>)}
              {(profiles ?? []).map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.fullName || "—"}</TableCell>
                  <TableCell>{p.email}</TableCell>
                  <TableCell>{p.organization || "—"}</TableCell>
                  <TableCell>{p.role || "—"}</TableCell>
                  <TableCell><div className="flex items-center gap-2"><Shield className="h-4 w-4 text-muted-foreground" /><select className="h-8 rounded-md border border-input bg-background px-2 text-xs" value={p.accessRole} onChange={(e)=>updateRole.mutate({ userId: p.id, accessRole: e.target.value as "admin"|"member" }, { onSuccess:()=>toast.success("Access updated"), onError:(err)=>toast.error(err.message) })}><option value="member">Member</option><option value="admin">Admin</option></select></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
