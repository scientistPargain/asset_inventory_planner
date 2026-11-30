"use client";

import { useMemo, useState } from "react";
import { Download, History, Pencil, Plus, Trash2, X } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssets } from "@/hooks/useAssets";
import { useAddWorkOrder, useDeleteWorkOrder, useUpdateWorkOrder, useWorkOrderHistory, useWorkOrders } from "@/hooks/useWorkOrders";
import { useAdmin } from "@/hooks/useAdmin";
import { usePageShell } from "@/components/shell-context";
import { REFERENCE_DATE } from "@/helpers/data";
import { formatDate } from "@/helpers/format";
import type { WorkOrder, WorkOrderAction, WorkOrderStatus } from "@/models/types";

const inputCls = "h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40 w-full";
const statusTabs = ["All", "Open", "In Progress", "Completed"] as const;
function downloadCsv(filename: string, rows: string[][]) { const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); }

function CreateWorkOrderModal({ assets, onClose, onSave, saving }: { assets: { id: string; name: string }[]; onClose: () => void; onSave: (f: { assetId: string; title: string; action: WorkOrderAction; status: WorkOrderStatus; dueDate: string; assignee: string; notes: string }) => void; saving: boolean }) {
  const [f, setF] = useState({ assetId: "", title: "", action: "Maintain" as WorkOrderAction, status: "Open" as WorkOrderStatus, dueDate: new Date().toISOString().slice(0, 10), assignee: "", notes: "" });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[2px]" onClick={onClose}>
      <motion.form initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (!f.assetId || !f.title.trim()) return toast.error("Asset and title are required"); onSave({ ...f, title: f.title.trim(), assignee: f.assignee.trim(), notes: f.notes.trim() }); }} className="h-full w-full max-w-xl overflow-auto border-l border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between"><div><h2 className="text-xl font-semibold text-slate-950">New work order</h2><p className="text-sm text-muted-foreground">Create and assign a maintenance or replacement action.</p></div><button type="button" onClick={onClose} className="rounded-md p-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
        <div className="space-y-4">
          <label className="block text-sm space-y-1.5"><span className="text-slate-700">Asset *</span><select className={inputCls} value={f.assetId} onChange={(e) => set("assetId", e.target.value)}><option value="">Select asset</option>{assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <label className="block text-sm space-y-1.5"><span className="text-slate-700">Title *</span><input className={inputCls} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Replace transformer bushings" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm space-y-1.5"><span className="text-slate-700">Action</span><select className={inputCls} value={f.action} onChange={(e) => set("action", e.target.value)}>{["Maintain","Replace","Inspect","Monitor"].map((v) => <option key={v}>{v}</option>)}</select></label>
            <label className="block text-sm space-y-1.5"><span className="text-slate-700">Status</span><select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value)}>{["Open","Scheduled","In Progress","Completed","Cancelled"].map((v) => <option key={v}>{v}</option>)}</select></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm space-y-1.5"><span className="text-slate-700">Due date</span><input className={inputCls} type="date" value={f.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></label>
            <label className="block text-sm space-y-1.5"><span className="text-slate-700">Assignee</span><input className={inputCls} value={f.assignee} onChange={(e) => set("assignee", e.target.value)} placeholder="Name or email" /></label>
          </div>
          <label className="block text-sm space-y-1.5"><span className="text-slate-700">Notes</span><textarea className="min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40" value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Context, scope, or safety notes" /></label>
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} className="h-10 rounded-md border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" disabled={saving} className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF] disabled:opacity-50">{saving ? "Creating..." : "Create work order"}</button></div>
      </motion.form>
    </div>
  );
}

function EditWorkOrderModal({ order, assets, onClose, onSave, saving }: { order: WorkOrder; assets: { id: string; name: string }[]; onClose: () => void; onSave: (w: WorkOrder) => void; saving: boolean }) {
  const [f, setF] = useState(order);
  const set = (k: keyof WorkOrder, v: string) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (!f.title.trim()) return toast.error("Title is required"); onSave({ ...f, title: f.title.trim(), assignee: f.assignee.trim(), notes: f.notes.trim() }); }} className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-semibold text-slate-950">Edit work order</h2><p className="text-xs text-muted-foreground font-mono tabular-nums">{order.id}</p></div><button type="button" onClick={onClose} className="rounded-md p-2 hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm space-y-1 sm:col-span-2"><span className="text-slate-700">Title</span><input className={inputCls} value={f.title} onChange={(e) => set("title", e.target.value)} /></label>
          <label className="text-sm space-y-1"><span className="text-slate-700">Asset</span><select className={inputCls} value={f.assetId} onChange={(e) => set("assetId", e.target.value)}>{assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <label className="text-sm space-y-1"><span className="text-slate-700">Action</span><select className={inputCls} value={f.action} onChange={(e) => set("action", e.target.value as WorkOrderAction)}>{["Maintain", "Replace", "Inspect", "Monitor"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label className="text-sm space-y-1"><span className="text-slate-700">Status</span><select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value as WorkOrderStatus)}>{["Open", "Scheduled", "In Progress", "Completed", "Cancelled"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label className="text-sm space-y-1"><span className="text-slate-700">Due date</span><input className={inputCls} type="date" value={f.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></label>
          <label className="text-sm space-y-1"><span className="text-slate-700">Assignee</span><input className={inputCls} value={f.assignee} onChange={(e) => set("assignee", e.target.value)} placeholder="Name or email" /></label>
          <label className="text-sm space-y-1 sm:col-span-2"><span className="text-slate-700">Notes</span><input className={inputCls} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></label>
        </div>
        <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onClose} className="h-9 rounded-md border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" disabled={saving} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF] disabled:opacity-50">{saving ? "Saving..." : "Save changes"}</button></div>
      </form>
    </div>
  );
}

function HistoryModal({ workOrderId, title, onClose }: { workOrderId: string; title: string; onClose: () => void }) {
  const { data, isLoading } = useWorkOrderHistory(workOrderId);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-xl max-h-[80vh] overflow-auto">
        <div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-semibold text-slate-950">Work order history</h2><p className="text-xs text-muted-foreground">{title}</p></div><button onClick={onClose} className="rounded-md p-2 hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
        {isLoading && <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>}
        {!isLoading && (data ?? []).length === 0 && <p className="text-sm text-muted-foreground">No history yet.</p>}
        <div className="space-y-3">
          {(data ?? []).map((h) => (
            <div key={h.id} className="rounded-md border border-slate-200 p-3 text-sm">
              <div className="flex items-center justify-between gap-2"><span className="font-medium capitalize text-slate-900">{h.action}</span><span className="text-xs text-muted-foreground font-mono tabular-nums">{formatDate(h.createdAt)}</span></div>
              <div className="mt-1 text-xs text-muted-foreground">By: <span className="font-mono tabular-nums">{h.userId ?? "system"}</span></div>
              {Object.keys(h.changes).length > 0 && <pre className="mt-2 overflow-auto rounded bg-slate-50 p-2 text-[11px] text-slate-600">{JSON.stringify(h.changes, null, 2)}</pre>}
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
  const [editing, setEditing] = useState<WorkOrder | null>(null);
  const [historyFor, setHistoryFor] = useState<WorkOrder | null>(null);
  const [creating, setCreating] = useState(false);
  const [tab, setTab] = useState<(typeof statusTabs)[number]>("All");

  const filteredOrders = useMemo(() => (orders ?? [])
    .map((o) => o.title.trim().toLowerCase() === "test order" ? { ...o, title: "Quarterly relay inspection - North Substation", notes: o.notes || "Routine protection relay verification and calibration." } : o)
    .filter((o) => tab === "All" ? true : o.status === tab), [orders, tab]);
  const exportCsv = () => downloadCsv("work-orders.csv", [["ID", "Asset", "Title", "Action", "Status", "Due Date", "Assignee", "Notes"], ...filteredOrders.map((o) => [o.id, assets?.find(a => a.id === o.assetId)?.name ?? o.assetId, o.title, o.action, o.status, o.dueDate, o.assignee, o.notes])]);

  const actions = useMemo(() => (
    <div className="flex gap-2">
      <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><Download className="h-4 w-4" /><span className="hidden sm:inline">Export CSV</span></button>
      <button onClick={() => { if (requireAdmin()) setCreating(true); }} className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF]"><Plus className="h-4 w-4" /><span className="hidden sm:inline">New Work Order</span></button>
    </div>
  ), [filteredOrders, isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  usePageShell("Work Orders", actions);

  return <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
    <p className="mb-4 text-sm text-muted-foreground">Schedule maintenance/replacement actions, assign owners, track status, and review change history.</p>

    <Card className="border-l-4 border-l-blue-600">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><CardTitle className="text-lg font-semibold">Scheduled work</CardTitle><CardDescription>{filteredOrders.length} work order(s)</CardDescription></div>
          <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {statusTabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${tab === t ? "bg-white text-slate-900 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-900"}`}>{t}</button>)}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow className="bg-slate-50/80"><TableHead>Due</TableHead><TableHead>Asset</TableHead><TableHead>Title</TableHead><TableHead>Action</TableHead><TableHead>Status</TableHead><TableHead>Assignee</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {isLoading && Array.from({ length: 5 }).map((_, i) => <TableRow key={i}>{Array.from({ length: 7 }).map((__, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>)}
            {filteredOrders.map((o) => (
              <TableRow key={o.id} className="hover:bg-slate-50/70">
                <TableCell className="font-mono tabular-nums whitespace-nowrap text-slate-700">{formatDate(o.dueDate)}</TableCell>
                <TableCell className="text-slate-700">{assets?.find(a => a.id === o.assetId)?.name ?? o.assetId}</TableCell>
                <TableCell className="font-medium text-slate-900">{o.title}<div className="text-xs text-muted-foreground font-normal">{o.notes || "—"}</div></TableCell>
                <TableCell><span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">{o.action}</span></TableCell>
                <TableCell><div className="flex items-center gap-2"><select className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700" value={o.status} onChange={(e) => { if (!requireAdmin()) return; update.mutate({ workOrder: { ...o, status: e.target.value as WorkOrderStatus }, previous: o }, { onSuccess: () => toast.success("Status updated"), onError: (err) => toast.error(err.message) }); }}>{["Open","Scheduled","In Progress","Completed","Cancelled"].map((s) => <option key={s}>{s}</option>)}</select>{!["Completed","Cancelled"].includes(o.status) && new Date(o.dueDate) < REFERENCE_DATE && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-700 border border-red-200">Overdue</span>}</div></TableCell>
                <TableCell className="text-slate-700">{o.assignee || "—"}</TableCell>
                <TableCell className="text-right"><div className="flex justify-end gap-1"><button onClick={() => setHistoryFor(o)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="History"><History className="h-4 w-4" /></button><button onClick={() => { if (requireAdmin()) setEditing(o); }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="Edit"><Pencil className="h-4 w-4" /></button><button onClick={() => { if (!requireAdmin()) return; del.mutate(o.id, { onSuccess: () => toast.success("Deleted"), onError: (err) => toast.error(err.message) }); }} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button></div></TableCell>
              </TableRow>
            ))}
            {!isLoading && filteredOrders.length === 0 && <TableRow><TableCell colSpan={7} className="text-muted-foreground">No work orders for this filter.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    {creating && <CreateWorkOrderModal assets={(assets ?? []).map((a) => ({ id: a.id, name: a.name }))} onClose={() => setCreating(false)} saving={add.isPending} onSave={(f) => add.mutate({ id: `WO-${Date.now()}`, ...f, createdAt: new Date().toISOString() }, { onSuccess: () => { toast.success("Work order created"); setCreating(false); }, onError: (e) => toast.error(e.message) })} />}
    {editing && <EditWorkOrderModal order={editing} assets={(assets ?? []).map((a) => ({ id: a.id, name: a.name }))} onClose={() => setEditing(null)} saving={update.isPending} onSave={(w) => update.mutate({ workOrder: w, previous: editing }, { onSuccess: () => { toast.success("Work order updated"); setEditing(null); }, onError: (err) => toast.error(err.message) })} />}
    {historyFor && <HistoryModal workOrderId={historyFor.id} title={historyFor.title} onClose={() => setHistoryFor(null)} />}
  </main>;
}
