"use client";

import { useEffect, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssets } from "@/hooks/useAssets";
import { useAddWorkOrder, useDeleteWorkOrder, useUpdateWorkOrder, useWorkOrders } from "@/hooks/useWorkOrders";
import { useAdmin } from "@/hooks/useAdmin";
import { formatDate } from "@/helpers/format";
import type { WorkOrder, WorkOrderAction, WorkOrderStatus } from "@/models/types";

const inputCls = "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40 w-full";
function downloadCsv(filename: string, rows: string[][]) { const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); }

export default function WorkOrdersPage() {
  const { data: orders, isLoading } = useWorkOrders();
  const { data: assets } = useAssets();
  const add = useAddWorkOrder(); const update = useUpdateWorkOrder(); const del = useDeleteWorkOrder();
  const { isAdmin } = useAdmin();
  const requireAdmin = () => { if (!isAdmin) { toast.error("You must be an admin to perform this action."); return false; } return true; };
  const [f, setF] = useState({ assetId: "", title: "", action: "Maintain" as WorkOrderAction, status: "Open" as WorkOrderStatus, dueDate: "", assignee: "", notes: "" });
  useEffect(() => { setF((p) => ({ ...p, dueDate: p.dueDate || new Date().toISOString().slice(0, 10) })); }, []);
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAdmin()) return;
    if (!f.assetId || !f.title.trim()) { toast.error("Asset and title are required"); return; }
    add.mutate({ id: `WO-${Date.now()}`, ...f, title: f.title.trim(), assignee: f.assignee.trim(), notes: f.notes.trim(), createdAt: new Date().toISOString() }, { onSuccess: () => { toast.success("Work order created"); setF({ ...f, title: "", notes: "" }); }, onError: (e) => toast.error(e.message) });
  };

  const exportCsv = () => downloadCsv("work-orders.csv", [["ID","Asset","Title","Action","Status","Due Date","Assignee","Notes"], ...(orders ?? []).map((o) => [o.id, assets?.find(a=>a.id===o.assetId)?.name ?? o.assetId, o.title, o.action, o.status, o.dueDate, o.assignee, o.notes])]);

  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Scheduling</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Work orders</h1><p className="mt-2 text-sm text-muted-foreground">Schedule maintenance/replacement actions, assign owners, and track status.</p></div>
      <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"><Download className="h-4 w-4" />Export CSV</button>
    </motion.div>

    <Card className="mb-6 border-border/70">
      <CardHeader><CardTitle className="text-lg">Create work order</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
          <select className={inputCls} value={f.assetId} onChange={(e)=>set("assetId",e.target.value)}><option value="">Select asset *</option>{(assets??[]).map((a)=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
          <input className={inputCls} placeholder="Title *" value={f.title} onChange={(e)=>set("title",e.target.value)} />
          <select className={inputCls} value={f.action} onChange={(e)=>set("action",e.target.value)}>{["Maintain","Replace","Inspect","Monitor"].map((v)=><option key={v}>{v}</option>)}</select>
          <input className={inputCls} type="date" value={f.dueDate} onChange={(e)=>set("dueDate",e.target.value)} />
          <input className={inputCls} placeholder="Assignee" value={f.assignee} onChange={(e)=>set("assignee",e.target.value)} />
          <input className={`${inputCls} sm:col-span-2`} placeholder="Notes" value={f.notes} onChange={(e)=>set("notes",e.target.value)} />
          <button type="submit" disabled={add.isPending} className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"><Plus className="h-4 w-4" />{add.isPending?"Creating...":"Create"}</button>
        </form>
      </CardContent>
    </Card>

    <Card className="border-border/70">
      <CardHeader><CardTitle className="text-xl">Scheduled work</CardTitle><CardDescription>{orders?.length ?? 0} work order(s)</CardDescription></CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Due</TableHead><TableHead>Asset</TableHead><TableHead>Title</TableHead><TableHead>Action</TableHead><TableHead>Status</TableHead><TableHead>Assignee</TableHead><TableHead></TableHead></TableRow></TableHeader>
          <TableBody>
            {isLoading && Array.from({length:5}).map((_,i)=><TableRow key={i}>{Array.from({length:7}).map((__,j)=><TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>)}
            {(orders ?? []).map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-mono whitespace-nowrap">{formatDate(o.dueDate)}</TableCell>
                <TableCell>{assets?.find(a=>a.id===o.assetId)?.name ?? o.assetId}</TableCell>
                <TableCell className="font-medium">{o.title}<div className="text-xs text-muted-foreground">{o.notes}</div></TableCell>
                <TableCell>{o.action}</TableCell>
                <TableCell><select className="h-8 rounded-md border border-input bg-background px-2 text-xs" value={o.status} onChange={(e)=>{ if (!requireAdmin()) return; update.mutate({ ...o, status: e.target.value as WorkOrderStatus }, { onSuccess:()=>toast.success("Status updated"), onError:(err)=>toast.error(err.message) }); }}>{["Open","Scheduled","In Progress","Completed","Cancelled"].map((s)=><option key={s}>{s}</option>)}</select></TableCell>
                <TableCell>{o.assignee || "—"}</TableCell>
                <TableCell className="text-right"><button onClick={()=>{ if (!requireAdmin()) return; del.mutate(o.id, { onSuccess:()=>toast.success("Deleted"), onError:(err)=>toast.error(err.message) }); }} className="rounded p-1.5 text-critical hover:bg-critical/10"><Trash2 className="h-4 w-4" /></button></TableCell>
              </TableRow>
            ))}
            {!isLoading && (orders ?? []).length === 0 && <TableRow><TableCell colSpan={7} className="text-muted-foreground">No work orders yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </main>;
}


