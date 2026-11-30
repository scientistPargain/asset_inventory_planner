"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, use, useMemo, useState } from "react";
import { ArrowLeft, Calendar, Clock, Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { ImageUpload } from "@/components/image-upload";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddDamageMarker, useAddMaintenanceRecord, useAsset, useDeleteMaintenanceRecord, useRemoveDamageMarker, useUpdateAsset, useUpdateDamageMarker, useUpdateMaintenanceRecord } from "@/hooks/useAssets";
import { useAdmin } from "@/hooks/useAdmin";
import { usePageShell } from "@/components/shell-context";
import { buildPlanItem } from "@/helpers/scoring";
import { formatDate, formatUsd } from "@/helpers/format";
import type { Asset, DamageMarker, DamageMarkerStatus, MaintenanceRecord } from "@/models/types";

const Asset3DViewer = dynamic(() => import("@/components/asset-3d-viewer").then((m) => m.Asset3DViewer), {
  ssr: false,
  loading: () => <Skeleton className="h-[520px] w-full rounded-lg" />,
});

const inputCls = "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40 w-full";

function EditAssetModal({ asset, onClose }: { asset: Asset; onClose: () => void }) {
  const update = useUpdateAsset();
  const { isAdmin } = useAdmin();
  const [f, setF] = useState(asset);
  const set = (k: keyof Asset, v: unknown) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (!isAdmin) { toast.error("You must be an admin to perform this action."); return; } update.mutate(f, { onSuccess: onClose }); }} className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-2xl max-h-[90vh] overflow-auto">
        <div className="mb-4 flex items-center justify-between"><h2 className="font-heading text-xl font-semibold">Edit asset</h2><button type="button" onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground">Close</button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className={inputCls} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Name" />
          <input className={inputCls} value={f.substation} onChange={(e) => set("substation", e.target.value)} placeholder="Substation" />
          <select className={inputCls} value={f.assetType} onChange={(e) => set("assetType", e.target.value)}>{["Transformer","Circuit Breaker","Disconnect Switch","Protective Relay","Capacitor Bank"].map((t)=><option key={t}>{t}</option>)}</select>
          <select className={inputCls} value={f.condition} onChange={(e) => set("condition", e.target.value)}>{["Good","Fair","Poor","Critical"].map((c)=><option key={c}>{c}</option>)}</select>
          <input className={inputCls} value={f.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} placeholder="Manufacturer" />
          <input className={inputCls} value={f.model} onChange={(e) => set("model", e.target.value)} placeholder="Model" />
          <input className={inputCls} value={f.serialNumber} onChange={(e) => set("serialNumber", e.target.value)} placeholder="Serial" />
          <input className={inputCls} type="date" value={f.installDate} onChange={(e) => set("installDate", e.target.value)} />
          <input className={inputCls} type="number" value={f.expectedLifeYears} onChange={(e) => set("expectedLifeYears", Number(e.target.value))} placeholder="Expected life years" />
          <input className={inputCls} type="number" value={f.conditionScore} onChange={(e) => set("conditionScore", Number(e.target.value))} placeholder="Condition score" />
          <select className={inputCls} value={f.criticality} onChange={(e) => set("criticality", Number(e.target.value))}>{[1,2,3,4,5].map((c)=><option key={c} value={c}>Criticality {c}</option>)}</select>
          <input className={inputCls} type="number" value={f.replacementCostUsd} onChange={(e) => set("replacementCostUsd", Number(e.target.value))} placeholder="Replacement cost USD" />
          <input className={inputCls} type="number" value={f.leadTimeMonths} onChange={(e) => set("leadTimeMonths", Number(e.target.value))} placeholder="Lead time months" />
          <input className={inputCls} type="date" value={f.lastInspectionDate} onChange={(e) => set("lastInspectionDate", e.target.value)} />
          <input className={`${inputCls} sm:col-span-2`} value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Notes" />
        </div>
        <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={onClose} className="h-9 rounded-md border px-4 text-sm">Cancel</button><button type="submit" disabled={update.isPending} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">{update.isPending?"Saving...":"Save changes"}</button></div>
      </form>
    </div>
  );
}

function MaintenanceForm({ initial, onSave, onCancel, saving }: { initial?: MaintenanceRecord; onSave: (m: MaintenanceRecord) => void; onCancel: () => void; saving: boolean }) {
  const [m, setM] = useState<MaintenanceRecord>(initial ?? { id: `MH-${Date.now()}`, date: new Date().toISOString().slice(0,10), type: "Inspection", summary: "", findings: "", costUsd: 0, downtimeHours: 0, technician: "" });
  const set = (k: keyof MaintenanceRecord, v: unknown) => setM((p) => ({ ...p, [k]: v }));
  return (
    <form onSubmit={(e)=>{e.preventDefault(); if(!m.summary.trim()) return; onSave(m);}} className="rounded-md border border-primary/30 bg-primary/5 p-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-4">
        <input className={inputCls} type="date" value={m.date} onChange={(e)=>set("date",e.target.value)} />
        <select className={inputCls} value={m.type} onChange={(e)=>set("type",e.target.value)}>{["Inspection","Preventive","Corrective"].map((t)=><option key={t}>{t}</option>)}</select>
        <input className={inputCls} placeholder="Technician" value={m.technician} onChange={(e)=>set("technician",e.target.value)} />
        <div className="grid grid-cols-2 gap-2"><input className={inputCls} type="number" placeholder="Cost USD" value={m.costUsd} onChange={(e)=>set("costUsd",Number(e.target.value))} /><input className={inputCls} type="number" placeholder="Downtime h" value={m.downtimeHours} onChange={(e)=>set("downtimeHours",Number(e.target.value))} /></div>
      </div>
      <input className={inputCls} placeholder="Summary *" value={m.summary} onChange={(e)=>set("summary",e.target.value)} />
      <input className={inputCls} placeholder="Findings" value={m.findings} onChange={(e)=>set("findings",e.target.value)} />
      <div className="flex gap-2"><button type="submit" disabled={saving} className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground disabled:opacity-50">{saving?"Saving...":"Save record"}</button><button type="button" onClick={onCancel} className="h-8 rounded-md border px-3 text-xs">Cancel</button></div>
    </form>
  );
}

function AssetDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: asset, isLoading } = useAsset(id);
  const addDamageMarker = useAddDamageMarker(id);
  const updateDamageMarker = useUpdateDamageMarker(id);
  const removeDamageMarker = useRemoveDamageMarker(id);
  const addMaintenance = useAddMaintenanceRecord(id);
  const updateMaintenance = useUpdateMaintenanceRecord(id);
  const deleteMaintenance = useDeleteMaintenanceRecord(id);
  const { isAdmin } = useAdmin();
  const requireAdmin = () => { if (!isAdmin) { toast.error("You must be an admin to perform this action."); return false; } return true; };
  const planItem = useMemo(() => (asset ? buildPlanItem(asset) : null), [asset]);
  usePageShell(asset?.name ? `Inventory / ${asset.name}` : "Asset Detail");
  const [pendingPoint, setPendingPoint] = useState<[number, number, number] | null>(null);
  const [note, setNote] = useState("");
  const [severity, setSeverity] = useState<DamageMarker["severity"]>("Medium");
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [markerFilter, setMarkerFilter] = useState<"All" | "High" | "Medium" | "Low" | "Resolved">("All");
  const [editingMarkerId, setEditingMarkerId] = useState<string | null>(null);
  const [markerDraft, setMarkerDraft] = useState<{ note: string; severity: DamageMarker["severity"]; status: DamageMarkerStatus }>({ note: "", severity: "Medium", status: "Open" });
  const filteredMarkers = useMemo(() => (asset?.damageMarkers ?? []).filter((m) => markerFilter === "All" ? true : markerFilter === "Resolved" ? m.status === "Resolved" : m.severity === markerFilter && m.status !== "Resolved"), [asset, markerFilter]);
  const [editingAsset, setEditingAsset] = useState(false);
  const [addingMaint, setAddingMaint] = useState(false);
  const [editingMaint, setEditingMaint] = useState<string | null>(null);

  if (isLoading) return <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-6"><Skeleton className="h-5 w-32" /><Skeleton className="h-10 w-96 max-w-full" /><div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]"><Skeleton className="h-[560px]" /><Skeleton className="h-[560px]" /></div></main>;
  if (!asset || !planItem) {
    return <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5"><p className="text-muted-foreground">Asset not found.</p><Link href="/assets" className="mt-4 inline-flex items-center gap-2 text-primary hover:underline"><ArrowLeft className="h-4 w-4" />Back to inventory</Link></main>;
  }

  const saveMarker = () => {
    if (!requireAdmin()) return;
    if (!pendingPoint || !note.trim()) return;
    addDamageMarker.mutate({ id: `DMG-${Date.now()}`, position: pendingPoint, note: note.trim(), severity, status: "Open", createdAt: new Date().toISOString(), photoUrl: photoUrls[0] ?? "", photoUrls }, { onSuccess: () => { setPendingPoint(null); setNote(""); setSeverity("Medium"); setPhotoUrls([]); toast.success("Damage marker saved"); }, onError: (e) => toast.error(e.message) });
  };

  return (
    <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/assets" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />Back to inventory</Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">{asset.name}</h1>
            <ConditionBadge condition={asset.condition} /><ActionBadge action={planItem.action} />
            <button onClick={() => { if (requireAdmin()) setEditingAsset(true); }} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"><Pencil className="h-3.5 w-3.5" />Edit</button>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{asset.assetType} · {asset.substation} · <span className="font-mono tabular-nums">{asset.id}</span></p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-48 rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"><div className="text-xs uppercase tracking-wider text-muted-foreground">Priority score</div><div className="mt-1 font-mono tabular-nums text-3xl font-semibold text-slate-950">{planItem.priorityScore}</div><Progress value={planItem.priorityScore} className="mt-3 h-2" /></div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="border-border/70 overflow-hidden">
          <CardHeader><CardTitle className="text-xl">3D inspection</CardTitle><CardDescription>Rotate, zoom, and click the equipment to mark damage points.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <Asset3DViewer asset={{ ...asset, damageMarkers: filteredMarkers }} onAddMarker={(pos) => { setPendingPoint(pos); setSelectedMarkerId(null); }} onRemoveMarker={(markerId) => { if (!requireAdmin()) return; removeDamageMarker.mutate(markerId); if (selectedMarkerId === markerId) setSelectedMarkerId(null); }} selectedMarkerId={selectedMarkerId} onSelectMarker={setSelectedMarkerId} />
            {pendingPoint ? (
              <div className="rounded-md border border-primary/30 bg-primary/5 p-4 space-y-3">
                <div className="text-sm font-medium flex items-center gap-2"><Plus className="h-4 w-4" />Add damage marker at ({pendingPoint.map((n)=>n.toFixed(2)).join(", ")})</div>
                <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                  <input value={note} onChange={(e)=>setNote(e.target.value)} placeholder="Describe damage" className={inputCls} />
                  <select value={severity} onChange={(e)=>setSeverity(e.target.value as DamageMarker["severity"])} className={inputCls}><option value="Low">Low severity</option><option value="Medium">Medium severity</option><option value="High">High severity</option></select>
                </div>
                <ImageUpload folder={`damage-markers/${id}`} value={photoUrls} onChange={setPhotoUrls} max={3} label="Add photo" />
                <div className="flex gap-2"><button onClick={saveMarker} disabled={addDamageMarker.isPending} className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground disabled:opacity-50">{addDamageMarker.isPending?"Saving...":"Save marker"}</button><button onClick={()=>{setPendingPoint(null); setNote(""); setPhotoUrls([]);}} className="h-8 rounded-md border px-3 text-xs">Cancel</button></div>
              </div>
            ) : <div className="text-xs text-muted-foreground">Damage markers: <span className="font-mono">{asset.damageMarkers.length}</span>. Click a marker in 3D to view or remove it.</div>}
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader><CardTitle className="text-xl">Plan recommendation</CardTitle><CardDescription>Transparent reasoning behind the ranking.</CardDescription></CardHeader>
          <CardContent>
            <div className="mb-4 grid gap-3 sm:grid-cols-3 text-sm">
              <div className="rounded-md bg-muted/40 p-3"><div className="text-muted-foreground flex items-center gap-1"><Wrench className="h-3.5 w-3.5"/>Action</div><div className="mt-1 font-medium">{planItem.action}</div></div>
              <div className="rounded-md bg-muted/40 p-3"><div className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3.5 w-3.5"/>Order by</div><div className="mt-1 font-medium">{planItem.orderByDate ? formatDate(planItem.orderByDate) : "N/A"}</div></div>
              <div className="rounded-md bg-muted/40 p-3"><div className="text-muted-foreground flex items-center gap-1"><Clock className="h-3.5 w-3.5"/>Lead time</div><div className="mt-1 font-medium">{asset.leadTimeMonths} months</div></div>
            </div>
            <ul className="space-y-2 text-sm">{planItem.reasons.map((reason, i) => (<li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" /><span>{reason}</span></li>))}</ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="border-border/70">
          <CardHeader><CardTitle className="text-xl">Asset details</CardTitle><CardDescription>Condition, age, and operational context.</CardDescription></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
            <div><div className="text-muted-foreground">Manufacturer / model</div><div className="font-medium">{asset.manufacturer} {asset.model}</div></div>
            <div><div className="text-muted-foreground">Serial number</div><div className="font-medium font-mono">{asset.serialNumber}</div></div>
            <div><div className="text-muted-foreground">Installed</div><div className="font-medium">{formatDate(asset.installDate)} ({planItem.ageYears.toFixed(1)} yr)</div></div>
            <div><div className="text-muted-foreground">Expected life</div><div className="font-medium">{asset.expectedLifeYears} years ({Math.round(planItem.lifeConsumedPercent)}% used)</div></div>
            <div><div className="text-muted-foreground">Condition score</div><div className="font-medium font-mono">{asset.conditionScore}/100</div></div>
            <div><div className="text-muted-foreground">Criticality</div><div className="font-medium font-mono">{asset.criticality}/5</div></div>
            <div><div className="text-muted-foreground">Replacement cost</div><div className="font-medium">{formatUsd(asset.replacementCostUsd)}</div></div>
            <div><div className="text-muted-foreground">Procurement lead time</div><div className="font-medium">{asset.leadTimeMonths} months</div></div>
            <div className="sm:col-span-2"><div className="text-muted-foreground">Notes</div><div className="font-medium">{asset.notes}</div></div>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader className="gap-3"><div><CardTitle className="text-xl">Damage markers</CardTitle><CardDescription>Inspection points marked on the 3D model.</CardDescription></div><div className="flex flex-wrap gap-2">{(["All","High","Medium","Low","Resolved"] as const).map((f) => <button key={f} onClick={() => setMarkerFilter(f)} className={`rounded-md px-2.5 py-1 text-xs font-medium border ${markerFilter===f?"bg-primary/10 text-primary border-primary/30":"border-border/70 text-muted-foreground hover:bg-muted"}`}>{f}</button>)}</div></CardHeader>
          <CardContent className="space-y-3">
            {filteredMarkers.length === 0 && <div className="text-sm text-muted-foreground">No markers for this filter.</div>}
            {filteredMarkers.map((m) => {
              const photos = (m.photoUrls?.length ? m.photoUrls : m.photoUrl ? [m.photoUrl] : []).filter(Boolean);
              const editing = editingMarkerId === m.id;
              return (
              <div key={m.id} onClick={() => setSelectedMarkerId(m.id)} className={`rounded-md border p-3 text-sm cursor-pointer transition-colors ${selectedMarkerId === m.id ? "border-primary bg-primary/5" : "border-border/70 hover:bg-muted/30"}`}>
                <div className="flex items-start gap-3">
                  {photos[0] ? <img src={photos[0]} alt="Damage marker" className="h-14 w-14 shrink-0 rounded object-cover border border-border/60" /> : <div className="h-14 w-14 shrink-0 rounded border border-dashed border-border/70 bg-muted/30" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2"><span className="font-medium">{m.severity} · {m.status}{photos.length > 1 ? <span className="ml-1 text-muted-foreground font-normal">· {photos.length} photos</span> : ""}</span><div className="flex items-center gap-2">{selectedMarkerId === m.id && <button onClick={(e) => { e.stopPropagation(); setSelectedMarkerId(null); }} className="text-xs text-muted-foreground hover:text-foreground">Close</button>}<button onClick={(e) => { e.stopPropagation(); if (!requireAdmin()) return; setEditingMarkerId(m.id); setMarkerDraft({ note: m.note, severity: m.severity, status: m.status }); }} className="text-xs text-primary hover:underline">Edit</button><button onClick={(e) => { e.stopPropagation(); if (!requireAdmin()) return; removeDamageMarker.mutate(m.id); if (selectedMarkerId === m.id) setSelectedMarkerId(null); }} disabled={removeDamageMarker.isPending} className="text-xs text-critical hover:underline disabled:opacity-50">Remove</button></div></div>
                    {!editing ? <><div className="mt-1 text-muted-foreground">{m.note}</div><div className="mt-1 font-mono text-[11px] text-muted-foreground">[{m.position.map((n)=>n.toFixed(2)).join(", ")}]</div></> : (
                      <div className="mt-2 space-y-2" onClick={(e)=>e.stopPropagation()}>
                        <input className={inputCls} value={markerDraft.note} onChange={(e)=>setMarkerDraft((p)=>({ ...p, note: e.target.value }))} />
                        <div className="grid grid-cols-2 gap-2"><select className={inputCls} value={markerDraft.severity} onChange={(e)=>setMarkerDraft((p)=>({ ...p, severity: e.target.value as DamageMarker["severity"] }))}><option>Low</option><option>Medium</option><option>High</option></select><select className={inputCls} value={markerDraft.status} onChange={(e)=>setMarkerDraft((p)=>({ ...p, status: e.target.value as DamageMarkerStatus }))}><option>Open</option><option>Resolved</option></select></div>
                        <div className="flex gap-2"><button onClick={()=>{ if(!requireAdmin()) return; updateDamageMarker.mutate({ ...m, ...markerDraft, resolvedAt: markerDraft.status === "Resolved" ? (m.resolvedAt ?? new Date().toISOString()) : undefined }, { onSuccess:()=>{ setEditingMarkerId(null); toast.success("Marker updated"); }, onError:(e)=>toast.error(e.message) }); }} className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground">Save</button><button onClick={()=>setEditingMarkerId(null)} className="h-8 rounded-md border px-3 text-xs">Cancel</button></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>);
            })}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-border/70">
        <CardHeader className="flex flex-row items-start justify-between gap-4"><div><CardTitle className="text-xl">Maintenance history</CardTitle><CardDescription>Detailed service, inspection, and corrective records.</CardDescription></div><button onClick={() => { if (requireAdmin()) setAddingMaint(true); }} className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"><Plus className="h-3.5 w-3.5" />Add record</button></CardHeader>
        <CardContent className="space-y-4">
          {addingMaint && <MaintenanceForm saving={addMaintenance.isPending} onCancel={() => setAddingMaint(false)} onSave={(m) => { if (!requireAdmin()) return; addMaintenance.mutate(m, { onSuccess: () => setAddingMaint(false) }); }} />}
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Summary</TableHead><TableHead>Findings</TableHead><TableHead>Technician</TableHead><TableHead className="text-right">Cost</TableHead><TableHead className="text-right">Downtime</TableHead><TableHead></TableHead></TableRow></TableHeader>
            <TableBody>
              {asset.maintenanceHistory.map((m) => editingMaint === m.id ? (
                <TableRow key={m.id}><TableCell colSpan={8}><MaintenanceForm initial={m} saving={updateMaintenance.isPending} onCancel={() => setEditingMaint(null)} onSave={(rec) => { if (!requireAdmin()) return; updateMaintenance.mutate(rec, { onSuccess: () => setEditingMaint(null) }); }} /></TableCell></TableRow>
              ) : (
                <TableRow key={m.id}>
                  <TableCell className="font-mono whitespace-nowrap">{formatDate(m.date)}</TableCell><TableCell>{m.type}</TableCell><TableCell className="font-medium">{m.summary}</TableCell><TableCell className="text-muted-foreground">{m.findings}</TableCell><TableCell>{m.technician}</TableCell><TableCell className="text-right font-mono">{formatUsd(m.costUsd)}</TableCell><TableCell className="text-right font-mono">{m.downtimeHours}h</TableCell>
                  <TableCell className="text-right"><div className="flex justify-end gap-1"><button onClick={() => { if (requireAdmin()) setEditingMaint(m.id); }} className="rounded p-1.5 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button><button onClick={() => { if (requireAdmin()) deleteMaintenance.mutate(m.id); }} className="rounded p-1.5 text-critical hover:bg-critical/10"><Trash2 className="h-3.5 w-3.5" /></button></div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {editingAsset && <EditAssetModal asset={asset} onClose={() => setEditingAsset(false)} />}
    </main>
  );
}

export default function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-6"><Skeleton className="h-5 w-32" /><Skeleton className="h-10 w-96 max-w-full" /><div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]"><Skeleton className="h-[560px]" /><Skeleton className="h-[560px]" /></div></main>}><AssetDetailContent params={params} /></Suspense>;
}


