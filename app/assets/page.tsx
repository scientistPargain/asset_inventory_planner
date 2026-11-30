"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Download, LayoutGrid, List, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { useAddAsset, useAssets, useRemoveAsset } from "@/hooks/useAssets";
import { useAdmin } from "@/hooks/useAdmin";
import { usePageShell } from "@/components/shell-context";
import { REFERENCE_DATE } from "@/helpers/data";
import { formatDate } from "@/helpers/format";
import type { Asset, AssetType, Condition } from "@/models/types";

const emptyForm = {
  name: "", id: "", assetType: "Transformer" as AssetType, substation: "",
  manufacturer: "", model: "", serialNumber: "", installDate: "2015-01-01",
  expectedLifeYears: 30, condition: "Good" as Condition, conditionScore: 80,
  criticality: 3 as 1 | 2 | 3 | 4 | 5, replacementCostUsd: 100000, leadTimeMonths: 6, notes: "",
};

function AddAssetModal({ onClose }: { onClose: () => void }) {
  const addAsset = useAddAsset();
  const { isAdmin } = useAdmin();
  const [f, setF] = useState(emptyForm);
  const set = (k: string, v: unknown) => setF((p) => ({ ...p, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) { toast.error("You must be an admin to perform this action."); return; }
    if (!f.name.trim() || !f.id.trim() || !f.substation.trim()) return;
    const asset: Asset = {
      ...f,
      id: f.id.trim(),
      name: f.name.trim(),
      substation: f.substation.trim(),
      manufacturer: f.manufacturer.trim() || "Unknown",
      model: f.model.trim() || "Unknown",
      serialNumber: f.serialNumber.trim() || f.id.trim(),
      lastInspectionDate: new Date().toISOString().slice(0, 10),
      maintenanceHistory: [],
      damageMarkers: [],
    };
    addAsset.mutate(asset, { onSuccess: onClose });
  };
  const field = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40";
  const label = "block text-sm space-y-1.5";
  const hint = "text-[11px] text-muted-foreground";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.form initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} onClick={(e) => e.stopPropagation()} onSubmit={submit} className="w-full max-w-3xl rounded-xl border border-border bg-card p-6 shadow-2xl max-h-[90vh] overflow-auto">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div><h2 className="font-heading text-xl font-semibold">Add asset</h2><p className="text-xs text-muted-foreground">Create a new substation equipment record. Fields marked * are required.</p></div>
          <button type="button" onClick={onClose} className="rounded-md p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>

        <div className="space-y-5">
          <section>
            <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Identity</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={label}><span>Asset name *</span><input className={field} placeholder="e.g. Transformer T-101" value={f.name} onChange={(e) => set("name", e.target.value)} required /></label>
              <label className={label}><span>Asset ID *</span><input className={field} placeholder="e.g. AST-001" value={f.id} onChange={(e) => set("id", e.target.value)} required /><span className={hint}>Unique identifier used in reports and work orders.</span></label>
              <label className={label}><span>Substation *</span><input className={field} placeholder="e.g. North Substation" value={f.substation} onChange={(e) => set("substation", e.target.value)} required /></label>
              <label className={label}><span>Asset type</span><select className={field} value={f.assetType} onChange={(e) => set("assetType", e.target.value)}>{["Transformer", "Circuit Breaker", "Disconnect Switch", "Protective Relay", "Capacitor Bank"].map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className={label}><span>Manufacturer</span><input className={field} placeholder="e.g. ABB" value={f.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} /></label>
              <label className={label}><span>Model</span><input className={field} placeholder="e.g. ONAN 50MVA" value={f.model} onChange={(e) => set("model", e.target.value)} /></label>
              <label className={label}><span>Serial number</span><input className={field} placeholder="Manufacturer serial number" value={f.serialNumber} onChange={(e) => set("serialNumber", e.target.value)} /></label>
              <label className={label}><span>Install date</span><input className={field} type="date" value={f.installDate} onChange={(e) => set("installDate", e.target.value)} /></label>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Condition & planning</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={label}><span>Condition</span><select className={field} value={f.condition} onChange={(e) => set("condition", e.target.value)}>{["Good", "Fair", "Poor", "Critical"].map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className={label}><span>Condition score (0-100)</span><input className={field} type="number" min={0} max={100} value={f.conditionScore} onChange={(e) => set("conditionScore", Number(e.target.value))} /><span className={hint}>100 = best condition, 0 = worst.</span></label>
              <label className={label}><span>Criticality</span><select className={field} value={f.criticality} onChange={(e) => set("criticality", Number(e.target.value))}>{[1,2,3,4,5].map((c) => <option key={c} value={c}>{c} - {["Lowest","Low","Medium","High","Highest"][c-1]}</option>)}</select></label>
              <label className={label}><span>Expected life (years)</span><input className={field} type="number" min={1} value={f.expectedLifeYears} onChange={(e) => set("expectedLifeYears", Number(e.target.value))} /></label>
              <label className={label}><span>Lead time (months)</span><input className={field} type="number" min={0} value={f.leadTimeMonths} onChange={(e) => set("leadTimeMonths", Number(e.target.value))} /><span className={hint}>Typical procurement/delivery time.</span></label>
              <label className={label}><span>Replacement cost (USD)</span><input className={field} type="number" min={0} value={f.replacementCostUsd} onChange={(e) => set("replacementCostUsd", Number(e.target.value))} /><span className={hint}>Estimated full replacement cost in USD.</span></label>
              <label className={`${label} sm:col-span-2`}><span>Notes</span><input className={field} placeholder="Any context, known issues, or planning notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} /></label>
            </div>
          </section>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-10 rounded-md border px-4 text-sm font-medium hover:bg-muted">Cancel</button>
          <button type="submit" disabled={addAsset.isPending} className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{addAsset.isPending ? "Adding..." : "Add asset"}</button>
        </div>
      </motion.form>
    </div>
  );
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}

function scoreTone(score: number) {
  if (score < 35) return "text-red-700 bg-red-50 border-red-100";
  if (score < 55) return "text-amber-700 bg-amber-50 border-amber-100";
  if (score < 80) return "text-blue-700 bg-blue-50 border-blue-100";
  return "text-emerald-700 bg-emerald-50 border-emerald-100";
}

export default function AssetsPage() {
  const { data: assets } = useAssets();
  const addAsset = useAddAsset();
  const removeAsset = useRemoveAsset();
  const { isAdmin } = useAdmin();
  const requireAdmin = () => { if (!isAdmin) { toast.error("You must be an admin to perform this action."); return false; } return true; };
  const fileRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [substation, setSubstation] = useState("all");
  const [condition, setCondition] = useState("all");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [showAdd, setShowAdd] = useState(false);

  const substations = useMemo(() => ["all", ...Array.from(new Set((assets ?? []).map((a) => a.substation))).sort()], [assets]);
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return (assets ?? []).filter((a) => {
      if (substation !== "all" && a.substation !== substation) return false;
      if (condition !== "all" && a.condition !== condition) return false;
      if (!query) return true;
      return `${a.id} ${a.name} ${a.assetType} ${a.substation} ${a.manufacturer} ${a.model}`.toLowerCase().includes(query);
    });
  }, [assets, q, substation, condition]);

  const actions = useMemo(() => (
    <div className="flex items-center gap-2">
      <button onClick={() => fileRef.current?.click()} className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Upload className="h-4 w-4" /><span className="hidden sm:inline">Import CSV</span></button>
      <button onClick={() => downloadCsv("asset-inventory.csv", [["ID","Name","Substation","Type","Condition","Condition Score","Age Years","Lead Time Months","Last Inspection","Replacement Cost USD"], ...filtered.map((a)=>{ const age=Math.max(0,Math.round((REFERENCE_DATE.getTime()-new Date(a.installDate).getTime())/(365.25*24*3600*1000))); return [a.id,a.name,a.substation,a.assetType,a.condition,String(a.conditionScore),String(age),String(a.leadTimeMonths),a.lastInspectionDate,String(a.replacementCostUsd)]; })])} className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Download className="h-4 w-4" /><span className="hidden sm:inline">Export CSV</span></button>
      <button onClick={() => setShowAdd(true)} className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF]"><Plus className="h-4 w-4" /><span className="hidden sm:inline">Add asset</span></button>
    </div>
  ), [filtered]);
  usePageShell("Inventory", actions);

  const duplicateAsset = (a: Asset) => {
    if (!requireAdmin()) return;
    const copy = { ...a, id: `${a.id}-COPY-${Date.now().toString().slice(-4)}`, name: `${a.name} (Copy)`, serialNumber: `${a.serialNumber}-COPY`, lastInspectionDate: new Date().toISOString().slice(0, 10), maintenanceHistory: [], damageMarkers: [] };
    addAsset.mutate(copy, { onSuccess: () => toast.success("Asset duplicated"), onError: (e) => toast.error(e.message) });
  };

  const importCsv = async (file?: File) => {
    if (!file) return;
    if (!requireAdmin()) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return toast.error("CSV must have header and at least one row");
    const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim().toLowerCase());
    const idx = (n: string) => headers.indexOf(n);
    let count = 0;
    for (const line of lines.slice(1)) {
      const cols = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g)?.map((c) => c.replace(/^"|"$/g, "").replace(/""/g, '"')) ?? line.split(",");
      const get = (n: string) => cols[idx(n)]?.trim() ?? "";
      const name = get("name"); const id = get("id") || `IMP-${Date.now()}-${count}`;
      if (!name) continue;
      const asset: Asset = { id, name, substation: get("substation") || "Unknown", assetType: (get("assettype") || get("type") || "Transformer") as Asset["assetType"], manufacturer: get("manufacturer") || "Unknown", model: get("model") || "Unknown", serialNumber: get("serialnumber") || id, installDate: get("installdate") || "2015-01-01", expectedLifeYears: Number(get("expectedlifeyears") || 30), condition: (get("condition") || "Good") as Asset["condition"], conditionScore: Number(get("conditionscore") || 80), criticality: (Number(get("criticality") || 3) as 1|2|3|4|5), replacementCostUsd: Number(get("replacementcostusd") || 0), leadTimeMonths: Number(get("leadtimemonths") || 6), lastInspectionDate: get("lastinspectiondate") || new Date().toISOString().slice(0,10), notes: get("notes") || "", maintenanceHistory: [], damageMarkers: [] };
      await new Promise<void>((resolve) => addAsset.mutate(asset, { onSuccess: () => { count++; resolve(); }, onError: () => resolve() }));
    }
    toast.success(`Imported ${count} asset(s)`);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
      <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => importCsv(e.target.files?.[0])} />
      <p className="mb-4 text-sm text-muted-foreground">Browse, inspect, add, or remove equipment. Open any asset for 3D inspection and maintenance history.</p>

      <Card className="border-border/70">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><CardTitle className="text-xl">Asset inventory</CardTitle><CardDescription>{filtered.length} asset{filtered.length === 1 ? "" : "s"} shown</CardDescription></div>
          <div className="flex rounded-md border border-border/70 p-0.5">
            <button onClick={() => setView("grid")} className={`rounded px-2.5 py-1.5 ${view === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><LayoutGrid className="h-4 w-4" /></button>
            <button onClick={() => setView("table")} className={`rounded px-2.5 py-1.5 ${view === "table" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><List className="h-4 w-4" /></button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_220px_180px]">
            <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, ID, type, manufacturer…" className="pl-9" /></div>
            <Select value={substation} onValueChange={(v) => setSubstation(v ?? "all")}>
              <SelectTrigger><SelectValue placeholder="All Substations" /></SelectTrigger>
              <SelectContent>{substations.map((s) => <SelectItem key={s} value={s}>{s === "all" ? "All Substations" : s}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={condition} onValueChange={(v) => setCondition(v ?? "all")}>
              <SelectTrigger><SelectValue placeholder="All Conditions" /></SelectTrigger>
              <SelectContent>{["all","Good","Fair","Poor","Critical"].map((c) => <SelectItem key={c} value={c}>{c === "all" ? "All Conditions" : c}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          <AnimatePresence mode="popLayout">
            {view === "grid" ? (
              <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((a) => {
                  const age = Math.max(0, Math.round((REFERENCE_DATE.getTime() - new Date(a.installDate).getTime()) / (365.25 * 24 * 3600 * 1000)));
                  return (
                    <motion.div key={a.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} className="group rounded-lg border border-border/70 bg-card p-4 transition-shadow hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/assets/detail?id=${a.id}`} className="font-heading text-lg font-semibold hover:text-primary hover:underline">{a.name}</Link>
                          <div className="text-xs text-muted-foreground">{a.substation} · {a.assetType}</div>
                        </div>
                        <ConditionBadge condition={a.condition} />
                      </div>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                        <div className="rounded-md border border-slate-200 bg-slate-50 p-2"><div className="text-muted-foreground">Age</div><div className="font-mono tabular-nums font-medium text-slate-800">{age} yr</div></div>
                        <div className={`rounded-md border p-2 ${scoreTone(a.conditionScore)}`}><div className="opacity-80">Score</div><div className="font-mono tabular-nums font-semibold">{a.conditionScore}/100</div></div>
                        <div className="rounded-md border border-slate-200 bg-slate-50 p-2"><div className="text-muted-foreground">Lead</div><div className="font-mono tabular-nums font-medium text-slate-800">{a.leadTimeMonths} mo</div></div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                        <span>Last inspection {formatDate(a.lastInspectionDate)}</span>
                        <div className="flex gap-1"><button onClick={() => duplicateAsset(a)} className="inline-flex items-center gap-1 rounded px-2 py-1 text-muted-foreground opacity-0 transition-opacity hover:bg-muted group-hover:opacity-100"><Copy className="h-3.5 w-3.5" />Copy</button><button onClick={() => { if (requireAdmin()) removeAsset.mutate(a.id); }} disabled={removeAsset.isPending} className="inline-flex items-center gap-1 rounded px-2 py-1 text-critical opacity-0 transition-opacity hover:bg-critical/10 group-hover:opacity-100 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" />Remove</button></div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow className="bg-slate-50/80"><TableHead>Asset</TableHead><TableHead>Substation</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Age</TableHead><TableHead>Condition</TableHead><TableHead className="text-right">Score</TableHead><TableHead>Last inspection</TableHead><TableHead className="text-right">Lead time</TableHead><TableHead></TableHead></TableRow></TableHeader>
                  <TableBody>
                    {filtered.map((a) => {
                      const age = Math.max(0, Math.round((REFERENCE_DATE.getTime() - new Date(a.installDate).getTime()) / (365.25 * 24 * 3600 * 1000)));
                      return (
                        <TableRow key={a.id} className="hover:bg-slate-50/70">
                          <TableCell><Link href={`/assets/detail?id=${a.id}`} className="font-medium text-slate-900 hover:text-primary hover:underline">{a.name}</Link><div className="text-xs text-muted-foreground font-mono tabular-nums">{a.id}</div></TableCell>
                          <TableCell className="text-slate-700">{a.substation}</TableCell>
                          <TableCell className="text-slate-700">{a.assetType}</TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-slate-700">{age} yr</TableCell>
                          <TableCell><ConditionBadge condition={a.condition} /></TableCell>
                          <TableCell className="text-right"><span className={`inline-flex rounded-md border px-2 py-0.5 font-mono tabular-nums text-xs font-medium ${scoreTone(a.conditionScore)}`}>{a.conditionScore}/100</span></TableCell>
                          <TableCell className="font-mono tabular-nums text-slate-600">{formatDate(a.lastInspectionDate)}</TableCell>
                          <TableCell className="text-right font-mono tabular-nums text-slate-700">{a.leadTimeMonths} mo</TableCell>
                          <TableCell className="text-right"><div className="flex justify-end gap-1"><button onClick={() => duplicateAsset(a)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Copy className="h-4 w-4" /></button><button onClick={() => { if (requireAdmin()) removeAsset.mutate(a.id); }} disabled={removeAsset.isPending} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button></div></TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </motion.div>
            )}
          </AnimatePresence>
          {filtered.length === 0 && <div className="py-10 text-center text-sm text-muted-foreground">No assets match the filters.</div>}
        </CardContent>
      </Card>

      <AnimatePresence>{showAdd && <AddAssetModal onClose={() => setShowAdd(false)} />}</AnimatePresence>
    </main>
  );
}


