"use client";

import { Activity, Shield, Users, Warehouse, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/hooks/useAdmin";
import { useAssets } from "@/hooks/useAssets";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import { useProfiles, useUpdateAccessRole } from "@/hooks/useProfile";
import { useWorkOrders } from "@/hooks/useWorkOrders";
import { usePageShell } from "@/components/shell-context";
import { formatDate } from "@/helpers/format";

export default function AdminPage() {
  const { isAdmin, loading, profile: me } = useAdmin();
  const { data: profiles, isLoading: profilesLoading } = useProfiles(isAdmin);
  const { data: assets, isLoading: assetsLoading } = useAssets(isAdmin);
  const { data: workOrders, isLoading: workOrdersLoading } = useWorkOrders(isAdmin);
  const { data: auditLogs, isLoading: auditLoading } = useAuditLogs(25, isAdmin);
  const updateRole = useUpdateAccessRole();

  usePageShell("Admin");

  if (loading) return <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5"><Skeleton className="h-40 w-full" /></main>;
  if (!isAdmin) return <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5 text-sm text-muted-foreground">You must be an admin to view this page.</main>;

  const totalUsers = profiles?.length ?? 0;
  const admins = (profiles ?? []).filter((p) => p.accessRole === "admin").length;
  const members = totalUsers - admins;
  const openWorkOrders = (workOrders ?? []).filter((w) => w.status !== "Completed" && w.status !== "Cancelled").length;
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.fullName || p.email || p.id]));

  const stats = [
    { label: "Total users", value: String(totalUsers), detail: `${admins} admin, ${members} member`, icon: Users },
    { label: "Assets tracked", value: String(assets?.length ?? 0), detail: "Inventory records", icon: Warehouse },
    { label: "Open work orders", value: String(openWorkOrders), detail: `${workOrders?.length ?? 0} total`, icon: Wrench },
    { label: "Audit events", value: String(auditLogs?.length ?? 0), detail: "Most recent 25", icon: Activity },
  ];

  return (
    <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
      <p className="mb-5 text-sm text-muted-foreground">Manage team access, review activity, and monitor system health.</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, detail, icon: Icon }) => (
          <Card key={label} className="border-border/70">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <CardDescription className="text-xs uppercase tracking-wider">{label}</CardDescription>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold tracking-tight font-mono">{assetsLoading || profilesLoading || workOrdersLoading || auditLoading ? "—" : value}</div>
              <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><Users className="h-5 w-5" />Team & access roles</CardTitle>
            <CardDescription>Roles control write access through RLS. Admins can manage assets, work orders, and team access.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Organization</TableHead><TableHead>Job title</TableHead><TableHead>Access role</TableHead></TableRow></TableHeader>
              <TableBody>
                {profilesLoading && Array.from({ length: 4 }).map((_, i) => <TableRow key={i}>{Array.from({ length: 5 }).map((__, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>)}
                {(profiles ?? []).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.fullName || "—"}</TableCell>
                    <TableCell>{p.email}</TableCell>
                    <TableCell>{p.organization || "—"}</TableCell>
                    <TableCell>{p.role || "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        <select
                          className="h-8 rounded-md border border-input bg-background px-2 text-xs disabled:opacity-50"
                          value={p.accessRole}
                          disabled={p.id === me?.id}
                          title={p.id === me?.id ? "You cannot change your own access role" : "Change access role"}
                          onChange={(e) => updateRole.mutate({ userId: p.id, accessRole: e.target.value as "admin" | "member" }, { onSuccess: () => toast.success("Access updated"), onError: (err) => toast.error(err.message) })}
                        >
                          <option value="member">Member</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><Activity className="h-5 w-5" />Recent audit activity</CardTitle>
            <CardDescription>Latest tracked actions. Audit log reads are restricted to admins.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead>Entity ID</TableHead><TableHead>User</TableHead></TableRow></TableHeader>
              <TableBody>
                {auditLoading && Array.from({ length: 4 }).map((_, i) => <TableRow key={i}>{Array.from({ length: 5 }).map((__, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>)}
                {!auditLoading && (auditLogs ?? []).length === 0 && <TableRow><TableCell colSpan={5} className="text-sm text-muted-foreground">No audit events yet.</TableCell></TableRow>}
                {(auditLogs ?? []).map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono whitespace-nowrap text-xs">{formatDate(log.createdAt)}</TableCell>
                    <TableCell className="font-medium">{log.action}</TableCell>
                    <TableCell>{log.entityType}</TableCell>
                    <TableCell className="font-mono text-xs">{log.entityId}</TableCell>
                    <TableCell className="text-xs text-foreground"><span title={log.userId ?? undefined}>{log.userId ? (nameById.get(log.userId) ?? "Unknown user") : "—"}</span></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
