"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, use, useMemo, useState } from "react";
import { ArrowLeft, Calendar, Clock, Plus, Wrench } from "lucide-react";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAddDamageMarker, useAsset, useRemoveDamageMarker } from "@/hooks/use-assets";
import { buildPlanItem } from "@/lib/scoring";
import { formatDate, formatUsd } from "@/lib/format";
import type { DamageMarker } from "@/lib/types";

const Asset3DViewer = dynamic(() => import("@/components/asset-3d-viewer").then((m) => m.Asset3DViewer), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full rounded-lg border border-border/70 bg-muted/40 animate-pulse" />,
});

function AssetDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: asset, isLoading } = useAsset(id);
  const addDamageMarker = useAddDamageMarker(id);
  const removeDamageMarker = useRemoveDamageMarker(id);
  const planItem = useMemo(() => (asset ? buildPlanItem(asset) : null), [asset]);
  const [pendingPoint, setPendingPoint] = useState<[number, number, number] | null>(null);
  const [note, setNote] = useState("");
  const [severity, setSeverity] = useState<DamageMarker["severity"]>("Medium");

  if (isLoading) {
    return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 text-muted-foreground">Loading asset…</div>;
  }

  if (!asset || !planItem) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <p className="text-muted-foreground">Asset not found.</p>
        <Link href="/assets" className="mt-4 inline-flex items-center gap-2 text-primary hover:underline"><ArrowLeft className="h-4 w-4" />Back to inventory</Link>
      </main>
    );
  }

  const saveMarker = () => {
    if (!pendingPoint || !note.trim()) return;
    addDamageMarker.mutate(
      {
        id: `DMG-${Date.now()}`,
        position: pendingPoint,
        note: note.trim(),
        severity,
        createdAt: new Date().toISOString(),
      },
      { onSuccess: () => { setPendingPoint(null); setNote(""); setSeverity("Medium"); } },
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/assets" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to inventory
      </Link>

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{asset.name}</h1>
            <ConditionBadge condition={asset.condition} />
            <ActionBadge action={planItem.action} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{asset.assetType} · {asset.substation} · <span className="font-mono">{asset.id}</span></p>
        </div>
        <div className="rounded-md border border-border/70 bg-card p-4 min-w-52">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Priority score</div>
          <div className="mt-1 font-mono text-3xl font-semibold">{planItem.priorityScore}</div>
          <Progress value={planItem.priorityScore} className="mt-3 h-2" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="border-border/70 overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl">3D inspection</CardTitle>
            <CardDescription>Rotate, zoom, and click the equipment to mark damage points.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Asset3DViewer
              asset={asset}
              onAddMarker={(pos) => { setPendingPoint(pos); }}
              onRemoveMarker={(markerId) => removeDamageMarker.mutate(markerId)}
            />
            {pendingPoint ? (
              <div className="rounded-md border border-primary/30 bg-primary/5 p-4 space-y-3">
                <div className="text-sm font-medium flex items-center gap-2"><Plus className="h-4 w-4" />Add damage marker at ({pendingPoint.map((n) => n.toFixed(2)).join(", ")})</div>
                <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                  <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Describe damage (e.g., oil leak, corrosion, crack)" className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
                  <select value={severity} onChange={(e) => setSeverity(e.target.value as DamageMarker["severity"])} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                    <option value="Low">Low severity</option>
                    <option value="Medium">Medium severity</option>
                    <option value="High">High severity</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button onClick={saveMarker} disabled={addDamageMarker.isPending} className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">{addDamageMarker.isPending ? "Saving..." : "Save marker"}</button>
                  <button onClick={() => { setPendingPoint(null); setNote(""); }} className="h-8 rounded-md border px-3 text-xs font-medium hover:bg-muted">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">Damage markers: <span className="font-mono">{asset.damageMarkers.length}</span>. Click a marker in 3D to view or remove it.</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-xl">Plan recommendation</CardTitle>
            <CardDescription>Transparent reasoning behind the ranking.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 grid gap-3 sm:grid-cols-3 text-sm">
              <div className="rounded-md bg-muted/40 p-3"><div className="text-muted-foreground flex items-center gap-1"><Wrench className="h-3.5 w-3.5"/>Action</div><div className="mt-1 font-medium">{planItem.action}</div></div>
              <div className="rounded-md bg-muted/40 p-3"><div className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3.5 w-3.5"/>Order by</div><div className="mt-1 font-medium">{planItem.orderByDate ? formatDate(planItem.orderByDate) : "N/A"}</div></div>
              <div className="rounded-md bg-muted/40 p-3"><div className="text-muted-foreground flex items-center gap-1"><Clock className="h-3.5 w-3.5"/>Lead time</div><div className="mt-1 font-medium">{asset.leadTimeMonths} months</div></div>
            </div>
            <ul className="space-y-2 text-sm">
              {planItem.reasons.map((reason, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-xl">Asset details</CardTitle>
            <CardDescription>Condition, age, and operational context.</CardDescription>
          </CardHeader>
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
          <CardHeader>
            <CardTitle className="text-xl">Damage markers</CardTitle>
            <CardDescription>Inspection points marked on the 3D model.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {asset.damageMarkers.length === 0 && <div className="text-sm text-muted-foreground">No damage markers yet. Click the 3D model to add one.</div>}
            {asset.damageMarkers.map((m) => (
              <div key={m.id} className="rounded-md border border-border/70 p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{m.severity} severity</span>
                  <button onClick={() => removeDamageMarker.mutate(m.id)} disabled={removeDamageMarker.isPending} className="text-xs text-critical hover:underline disabled:opacity-50">Remove</button>
                </div>
                <div className="mt-1 text-muted-foreground">{m.note}</div>
                <div className="mt-1 font-mono text-[11px] text-muted-foreground">[{m.position.map((n) => n.toFixed(2)).join(", ")}]</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-border/70">
        <CardHeader>
          <CardTitle className="text-xl">Maintenance history</CardTitle>
          <CardDescription>Detailed service, inspection, and corrective records.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead>Findings</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead className="text-right">Cost</TableHead>
                <TableHead className="text-right">Downtime</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {asset.maintenanceHistory.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-mono whitespace-nowrap">{formatDate(m.date)}</TableCell>
                  <TableCell>{m.type}</TableCell>
                  <TableCell className="font-medium">{m.summary}</TableCell>
                  <TableCell className="text-muted-foreground">{m.findings}</TableCell>
                  <TableCell>{m.technician}</TableCell>
                  <TableCell className="text-right font-mono">{formatUsd(m.costUsd)}</TableCell>
                  <TableCell className="text-right font-mono">{m.downtimeHours}h</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}

export default function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 text-muted-foreground">Loading asset…</div>}>
      <AssetDetailContent params={params} />
    </Suspense>
  );
}
