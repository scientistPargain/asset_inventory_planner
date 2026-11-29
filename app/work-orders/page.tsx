"use client";

import { useEffect, useState } from "react";
import { Download, History, Pencil, Plus, Trash2, X } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssets } from "@/hooks/useAssets";
import { useAddWorkOrder, useDeleteWorkOrder, useUpdateWorkOrder, useWorkOrderHistory, useWorkOrders } from "@/hooks/useWorkOrders";
import { useAdmin } from "@/hooks/useAdmin";
import { formatDate } from "@/helpers/format";
import type { WorkOrder, WorkOrderAction, WorkOrderStatus } from "@/models/types";

const inputCls = "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40 w-full";
function downloadCsv(filename: string, rows: string[][]) { const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); }

function EditWorkOrderModal({ order, assets, onClose, onSave, saving }: { order: WorkOrder; assets: { id: string; name: string }[]; onClose: () => void; onSave: (w: WorkOrder) => void; saving: boolean }) {
  const [f, setF] = useState(order);
  const set = (k: keyof WorkOrder, v: string) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (!f.title.trim()) return toast.error("Title is required"); onSave({ ...f, title: f.title.trim(), assignee: f.assignee.trim(), notes: f.notes.trim() }); }} className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between"><div><h2 className="font-heading text-xl font-semibold">Edit work order</h2><p className="text-xs text-muted-foreground font-mono">{order.id}</p></div><button type="button" onClick={onClose} className="rounded-md p-2 hover:bg-muted"><X className="h-4 w-4" /></button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm space-y-1 sm:col-span-2"><span className="text-muted-foreground">Title</span><input className={inputCls} value={f.title} onChange={(e) => set("title", e.target.value)} /></label>
          <label className="text-sm space-y-1"><span className="text-muted-foreground">Asset</span><select className={inputCls} value={f.assetId} onChange={(e) => set("assetId", e.target.value)}>{assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <label className="text-sm space-y-1"><span className="text-muted-foreground">Action</span><select className={inputCls} value={f.action} onChange={(e) => set("action", e.target.value as WorkOrderAction)}>{["Maintain", "Replace", "Inspect", "Monitor"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label className="text-sm space-y-1"><span className="text-muted-foreground">Status</span><select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value as WorkOrderStatus)}>{["Open", "Scheduled", "In Progress", "Completed", "Cancelled"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label className="text-sm space-y-1"><span className="text-muted-foreground">Due date</span><input className={inputCls} type="date" value={f.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></label>
          <label className="text-sm space-y-1"><span className="text-muted-foreground">Assignee</span><input className={inputCls} value={f.assignee} onChange={(e) => set("assignee", e.target.value)} placeholder="Name or email" /></label>
          <label className="text-sm space-y-1"><span className="text-muted-foreground">Notes</span><input className={inputCls} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></label>
        </div>
        <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onClose} className="h-9 rounded-md border px-4 text-sm">Cancel</button><button type="submit" disabled={saving} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">{saving ? "Saving..." : "Save changes"}</button></div>
      </form>
    </div>
  );
}

function HistoryModal({ workOrderId, title, onClose }: { workOrderId: string; title: string; onClose: () => void }) {
  const { data, isLoading } = useWorkOrderHistory(workOrderId);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-2xl max-h-[80vh] overflow-auto">
        <div className="mb-4 flex items-center justify-between"><div><h2 className="font-heading text-xl font-semibold">Work order history</h2><p className="text-xs text-muted-foreground">{title}</p></div><button onClick={onClose} className="rounded-md p-2 hover:bg-muted"><X className="h-4 w-4" /></button></div>
        {isLoading && <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>}
        {!isLoading && (data ?? []).length === 0 && <p className="text-sm text-muted-foreground">No history yet.</p>}
        <div className="space-y-3">
          {(data ?? []).map((h) => (
            <div key={h.id} className="rounded-md border border-border/70 p-3 text-sm">
              <div className="flex items-center justify-between gap-2"><span className="font-medium capitalize">{h.action}</span><span className="text-xs text-muted-foreground font-mono">{formatDate(h.createdAt)}</span></div>
              <div className="mt-1 text-xs text-muted-foreground">By: <span className="font-mono">{h.userId ?? "system"}</span></div>
              {Object.keys(h.changes).length > 0 && <pre className="mt-2 overflow-auto rounded bg-muted/40 p-2 text-[11px] text-muted-foreground">{JSON.stringify(h.changes, null, 2)}</pre>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function WorkOrdersPage() {
  const { data: orders, isLoading } = useWorkOrders();
  const { data: assets } = useAssets();
  const add = useAddWorkOrder(); const update = useUpdateWorkOrder(); const del = useDeleteWorkOrder();
  const { isAdmin } = useAdmin();
  const requireAdmin = () => { if (!isAdmin) { toast.error("You must be an admin to perform this action."); return false; } return true; };
  const [f, setF] = useState({ assetId: "", title: "", action: "Maintain" as WorkOrderAction, status: "Open" as WorkOrderStatus, dueDate: "", assignee: "", notes: "" });
  const [editing, setEditing] = useState<WorkOrder | null>(null);
  const [historyFor, setHistoryFor] = useState<WorkOrder | null>(null);
  useEffect(() => { setF((p) => ({ ...p, dueDate: p.dueDate || new Date().toISOString().slice(0, 10) })); }, []);
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAdmin()) return;
    if (!f.assetId || !f.title.trim()) { toast.error("Asset and title are required"); return; }
    add.mutate({ id: `WO-${Date.now()}`, ...f, title: f.title.trim(), assignee: f.assignee.trim(), notes: f.notes.trim(), createdAt: new Date().toISOString() }, { onSuccess: () => { toast.success("Work order created"); setF({ ...f, title: "", notes: "" }); }, onError: (e) => toast.error(e.message) });
  };

  const exportCsv = () => downloadCsv("work-orders.csv", [["ID", "Asset", "Title", "Action", "Status", "Due Date", "Assignee", "Notes"], ...(orders ?? []).map((o) => [o.id, assets?.find(a => a.id === o.assetId)?.name ?? o.assetId, o.title, o.action, o.status, o.dueDate, o.assignee, o.notes])]);

  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Scheduling</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Work orders</h1><p className="mt-2 text-sm text-muted-foreground">Schedule maintenance/replacement actions, assign owners, track status, and review change history.</p></div>
      <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"><Download className="h-4 w-4" />Export CSV</button>
    </motion.div>

    <Card className="mb-6 border-border/70">
      <CardHeader><CardTitle className="text-lg">Create work order</CardTitle><CardDescription>Admins can create and assign work orders.</CardDescription></CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
          <select className={inputCls} value={f.assetId} onChange={(e) => set("assetId", e.target.value)}><option value="">Select asset *</option>{(assets ?? []).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          <input className={inputCls} placeholder="Title *" value={f.title} onChange={(e) => set("title", e.target.value)} />
          <select className={inputCls} value={f.action} onChange={(e) => set("action", e.target.value)}>{["Maintain", "Replace", "Inspect", "Monitor"].map((v) => <option key={v}>{v}</option>)}</select>
          <input className={inputCls} type="date" value={f.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
          <input className={inputCls} placeholder="Assignee" value={f.assignee} onChange={(e) => set("assignee", e.target.value)} />
          <input className={`${inputCls} sm:col-span-2`} placeholder="Notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} />
          <button type="submit" disabled={add.isPending} className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"><Plus className="h-4 w-4" />{add.isPending ? "Creating..." : "Create"}</button>
        </form>
      </CardContent>
    </Card>

    <Card className="border-border/70">
      <CardHeader><CardTitle className="text-xl">Scheduled work</CardTitle><CardDescription>{orders?.length ?? 0} work order(s)</CardDescription></CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Due</TableHead><TableHead>Asset</TableHead><TableHead>Title</TableHead><TableHead>Action</TableHead><TableHead>Status</TableHead><TableHead>Assignee</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {isLoading && Array.from({ length: 5 }).map((_, i) => <TableRow key={i}>{Array.from({ length: 7 }).map((__, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>)}
            {(orders ?? []).map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-mono whitespace-nowrap">{formatDate(o.dueDate)}</TableCell>
                <TableCell>{assets?.find(a => a.id === o.assetId)?.name ?? o.assetId}</TableCell>
                <TableCell className="font-medium">{o.title}<div className="text-xs text-muted-foreground">{o.notes || "—"}</div></TableCell>
                <TableCell>{o.action}</TableCell>
                <TableCell><select className="h-8 rounded-md border border-input bg-background px-2 text-xs" value={o.status} onChange={(e) => { if (!requireAdmin()) return; update.mutate({ workOrder: { ...o, status: e.target.value as WorkOrderStatus }, previous: o }, { onSuccess: () => toast.success("Status updated"), onError: (err) => toast.error(err.message) }); }}>{["Open", "Scheduled", "In Progress", "Completed", "Cancelled"].map((s) => <option key={s}>{s}</option>)}</select></TableCell>
                <TableCell>{o.assignee || "—"}</TableCell>
                <TableCell className="text-right"><div className="flex justify-end gap-1"><button onClick={() => setHistoryFor(o)} className="rounded p-1.5 hover:bg-muted" title="History"><History className="h-4 w-4" /></button><button onClick={() => { if (requireAdmin()) setEditing(o); }} className="rounded p-1.5 hover:bg-muted" title="Edit"><Pencil className="h-4 w-4" /></button><button onClick={() => { if (!requireAdmin()) return; del.mutate(o.id, { onSuccess: () => toast.success("Deleted"), onError: (err) => toast.error(err.message) }); }} className="rounded p-1.5 text-critical hover:bg-critical/10" title="Delete"><Trash2 className="h-4 w-4" /></button></div></TableCell>
              </TableRow>
            ))}
            {!isLoading && (orders ?? []).length === 0 && <TableRow><TableCell colSpan={7} className="text-muted-foreground">No work orders yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    {editing && <EditWorkOrderModal order={editing} assets={(assets ?? []).map((a) => ({ id: a.id, name: a.name }))} onClose={() => setEditing(null)} saving={update.isPending} onSave={(w) => update.mutate({ workOrder: w, previous: editing }, { onSuccess: () => { toast.success("Work order updated"); setEditing(null); }, onError: (err) => toast.error(err.message) })} />}
    {historyFor && <HistoryModal workOrderId={historyFor.id} title={historyFor.title} onClose={() => setHistoryFor(null)} />}
  </main>;
}
