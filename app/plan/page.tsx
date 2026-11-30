"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronDown, Download, FileText, RotateCcw, Wrench } from "lucide-react";
import { toast } from "sonner";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/usePlan";
import { useAssets } from "@/hooks/useAssets";
import { useAddWorkOrder } from "@/hooks/useWorkOrders";
import { useAdmin } from "@/hooks/useAdmin";
import { usePageShell } from "@/components/shell-context";
import { REFERENCE_DATE } from "@/helpers/data";
import { clamp, formatDate, formatUsd } from "@/helpers/format";
import { DEFAULT_WEIGHTS } from "@/helpers/scoring";
import type { PlanItem, ScoringWeights } from "@/models/types";

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const presets: { name: string; weights: ScoringWeights }[] = [
  { name: "Balanced", weights: { condition: 0.3, age: 0.25, maintenance: 0.15, criticality: 0.15, leadTime: 0.15 } },
  { name: "Criticality First", weights: { condition: 0.25, age: 0.15, maintenance: 0.1, criticality: 0.35, leadTime: 0.15 } },
  { name: "Budget Focused", weights: { condition: 0.2, age: 0.35, maintenance: 0.1, criticality: 0.1, leadTime: 0.25 } },
];

function breakdown(item: PlanItem, weights: ScoringWeights) {
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const wn = { condition: weights.condition / total, age: weights.age / total, maintenance: weights.maintenance / total, criticality: weights.criticality / total, leadTime: weights.leadTime / total };
  const conditionU = clamp(100 - item.asset.conditionScore, 0, 100);
  const ageU = clamp((item.ageYears / item.asset.expectedLifeYears) * 100, 0, 130);
  const maintU = clamp((item.monthsSinceMaintenance / 24) * 100, 0, 100);
  const critU = (item.asset.criticality / 5) * 100;
  const leadU = clamp((item.asset.leadTimeMonths / 12) * 100, 0, 100);
  const raw = [
    { key: "Condition", value: conditionU * wn.condition, color: "#3B82F6" },
    { key: "Age", value: ageU * wn.age, color: "#8B5CF6" },
    { key: "Maintenance", value: maintU * wn.maintenance, color: "#14B8A6" },
    { key: "Criticality", value: critU * wn.criticality, color: "#F59E0B" },
    { key: "Lead Time", value: leadU * wn.leadTime, color: "#64748B" },
  ];
  const sum = raw.reduce((a, b) => a + b.value, 0) || 1;
  return raw.map((r) => ({ ...r, pct: (r.value / sum) * 100 }));
}

function PlanContent() {
  const params = useSearchParams();
  const [reportView, setReportView] = useState(params.get("report") === "1");
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const { data: plan, isLoading } = usePlan(weights);
  const { data: assets } = useAssets();
  const addWorkOrder = useAddWorkOrder();
  const { isAdmin } = useAdmin();
  const totalWeight = Math.round(Object.values(weights).reduce((a, b) => a + b, 0) * 100);
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const normalized = useMemo(() => {
    const n = { ...weights };
    (Object.keys(n) as (keyof ScoringWeights)[]).forEach((k) => { n[k] = Number((n[k] / total).toFixed(3)); });
    return n;
  }, [weights, total]);

  const setW = (k: keyof ScoringWeights, v: number) => setWeights((p) => ({ ...p, [k]: v }));

  const exportPlan = () => {
    const rows = [["Rank","Asset ID","Asset","Substation","Condition","Action","Priority Score","Suggested By","Order By","Replacement Cost","Lead Time Months","Reasons"]];
    (plan ?? []).forEach((item, i) => rows.push([String(i+1), item.asset.id, item.asset.name, item.asset.substation, item.asset.condition, item.action, String(item.priorityScore), item.suggestedByDate, item.orderByDate ?? "", String(item.asset.replacementCostUsd), String(item.asset.leadTimeMonths), item.reasons.join(" | ")]));
    downloadCsv("asset-plan.csv", rows);
  };

  const actions = useMemo(() => (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => setWeights(DEFAULT_WEIGHTS)} className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><RotateCcw className="h-4 w-4" /><span className="hidden sm:inline">Reset weights</span></button>
      <button onClick={() => setReportView((v) => !v)} className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><FileText className="h-4 w-4" /><span className="hidden sm:inline">{reportView ? "Plan view" : "Report view"}</span></button>
      {reportView && <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><span className="hidden sm:inline">Print / Save PDF</span><span className="sm:hidden">Print</span></button>}
      <button onClick={exportPlan} className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF]"><Download className="h-4 w-4" /><span className="hidden sm:inline">Export CSV</span></button>
    </div>
  ), [plan, reportView]); // eslint-disable-line react-hooks/exhaustive-deps
  usePageShell(reportView ? "Report" : "Plan", actions);

  if (reportView) {
    return (
      <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5 print:px-0 print:py-0">
        <p className="mb-5 text-sm text-muted-foreground print:hidden">Printable summary for procurement and maintenance planning.</p>
        <div className="hidden print:block mb-6"><h1 className="text-2xl font-semibold">Asset Planning Report</h1><p className="text-sm">Reference date: {formatDate(REFERENCE_DATE.toISOString())}</p></div>
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-2">Assumptions</h2>
          <ul className="text-sm list-disc pl-5 space-y-1 text-muted-foreground print:text-black">
            <li>Reference date: {formatDate(REFERENCE_DATE.toISOString())}. Remaining life = expected life - age (heuristic).</li>
            <li>Weights: Condition {DEFAULT_WEIGHTS.condition*100}%, Age {DEFAULT_WEIGHTS.age*100}%, Maintenance {DEFAULT_WEIGHTS.maintenance*100}%, Criticality {DEFAULT_WEIGHTS.criticality*100}%, Lead time {DEFAULT_WEIGHTS.leadTime*100}%.</li>
            <li>Lead-time risk flags assets when remaining life is close to procurement lead time.</li>
          </ul>
        </section>
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3">Prioritized Plan</h2>
          <div className="space-y-3">
            {(plan ?? []).map((item, i) => (
              <div key={item.asset.id} className="rounded-md border border-border p-4 print:break-inside-avoid">
                <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs">#{i+1}</span><span className="font-semibold">{item.asset.name}</span><span className="text-xs text-muted-foreground print:text-black">{item.asset.substation} · {item.asset.condition} · {item.action} · Score {item.priorityScore}</span></div>
                <div className="text-xs mt-1 text-muted-foreground print:text-black">Suggested: {formatDate(item.suggestedByDate)} · Order by: {item.orderByDate ? formatDate(item.orderByDate) : "N/A"} · {item.action === "Replace" ? "Replacement cost" : "Replacement cost if deferred"}: {formatUsd(item.asset.replacementCostUsd)} · Lead time: {item.asset.leadTimeMonths} mo</div>
                <ul className="mt-2 text-xs list-disc pl-5 space-y-0.5">{item.reasons.map((r, idx)=><li key={idx}>{r}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-3">Damage Markers</h2>
          <div className="space-y-2 text-sm">
            {(assets ?? []).flatMap((a) => a.damageMarkers.map((m) => ({ asset: a, m }))).map(({ asset, m }) => (
              <div key={m.id} className="border-b border-border pb-2 print:break-inside-avoid">
                <span className="font-medium">{asset.name}</span> - {m.severity}: {m.note} {m.photoUrl ? `(Photo: ${m.photoUrl})` : ""}
              </div>
            ))}
            {(assets ?? []).every((a) => a.damageMarkers.length === 0) && <div className="text-muted-foreground print:text-black">No damage markers recorded.</div>}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
      <p className="mb-4 text-sm text-muted-foreground">Ranked by transparent scoring. Adjust weights to see how priorities change. As-of date: <span className="font-mono tabular-nums">{formatDate(REFERENCE_DATE.toISOString())}</span>.</p>

      <Card className="mb-6">
        <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><CardTitle className="text-lg font-semibold">Planning inputs (weights)</CardTitle><CardDescription>Adjust factor importance. Weights are normalized automatically for scoring.</CardDescription></div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium font-mono tabular-nums ${totalWeight === 100 ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}>Total Weight: {totalWeight}%</span>
            {presets.map((p) => <button key={p.name} onClick={() => setWeights(p.weights)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">{p.name}</button>)}
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {([["condition","Condition"],["age","Age / life used"],["maintenance","Maintenance recency"],["criticality","Criticality"],["leadTime","Lead time"]] as [keyof ScoringWeights,string][]).map(([k,label]) => (
            <div key={k} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
              <div className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900">{Math.round(normalized[k]*100)}%</div>
              <input type="range" min={0} max={100} value={Math.round(weights[k]*100)} onChange={(e)=>setW(k, Number(e.target.value)/100)} className="mt-2 w-full accent-primary" />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading && <div className="space-y-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-44 w-full" />)}</div>}
        {plan?.map((item, index) => {
          const segs = breakdown(item, weights);
          return (
          <motion.div key={item.asset.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.04, 0.3) }}>
          <Card>
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className="font-mono tabular-nums text-xs text-muted-foreground">#{index + 1}</span><Link href={`/assets/detail?id=${item.asset.id}`} className="text-xl font-semibold text-slate-900 hover:text-primary hover:underline">{item.asset.name}</Link><ConditionBadge condition={item.asset.condition} /><ActionBadge action={item.action} /></div>
                  <div className="text-sm text-muted-foreground">{item.asset.substation} · {item.asset.assetType} · <span className="font-mono tabular-nums">{item.asset.id}</span> · Replacement <span className="font-mono tabular-nums">{formatUsd(item.asset.replacementCostUsd)}</span> · Lead time <span className="font-mono tabular-nums">{item.asset.leadTimeMonths} mo</span></div>
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <div><span className="text-muted-foreground">Suggested by:</span> <span className="font-medium font-mono tabular-nums">{formatDate(item.suggestedByDate)}</span></div>
                    <div><span className="text-muted-foreground">Order by:</span> <span className="font-medium font-mono tabular-nums">{item.orderByDate ? formatDate(item.orderByDate) : "Not required now"}</span></div>
                    <div><span className="text-muted-foreground">Age / life used:</span> <span className="font-medium font-mono tabular-nums">{item.ageYears.toFixed(1)} yr / {Math.round(item.lifeConsumedPercent)}%</span></div>
                    <div><span className="text-muted-foreground">Last maintenance:</span> <span className="font-medium font-mono tabular-nums">{Math.round(item.monthsSinceMaintenance)} mo ago</span></div>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground"><span>Score contribution</span><span className="font-mono tabular-nums">Priority {item.priorityScore}</span></div>
                    <div className="flex h-3 overflow-hidden rounded-full bg-slate-100 border border-slate-200">
                      {segs.map((s) => <div key={s.key} title={`${s.key}: ${s.pct.toFixed(1)}%`} style={{ width: `${s.pct}%`, backgroundColor: s.color }} />)}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">{segs.map((s) => <span key={s.key} className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ backgroundColor: s.color }} />{s.key}</span>)}</div>
                  </div>
                </div>
                <div className="w-full sm:w-auto sm:min-w-52 rounded-lg border border-slate-200 bg-slate-50/70 p-4"><div className="text-xs uppercase tracking-wider text-muted-foreground">Priority score</div><div className="mt-1 font-mono tabular-nums text-3xl font-semibold text-slate-950">{item.priorityScore}</div><Progress value={item.priorityScore} className="mt-3 h-2" /><button onClick={() => { if (!isAdmin) { toast.error("You must be an admin to perform this action."); return; } addWorkOrder.mutate({ id: `WO-${Date.now()}`, assetId: item.asset.id, title: `${item.action}: ${item.asset.name}`, action: item.action, status: "Open", dueDate: item.suggestedByDate, assignee: "", notes: item.reasons[0] ?? "", createdAt: new Date().toISOString() }, { onSuccess: () => toast.success("Work order created"), onError: (e) => toast.error(e.message) }); }} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"><Wrench className="h-3.5 w-3.5" />Create work order</button></div>
              </div>
              <details className="mt-4 rounded-lg border border-slate-200 bg-slate-50/50">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-600 [&::-webkit-details-marker]:hidden">Show detailed audit breakdown <ChevronDown className="h-4 w-4" /></summary>
                <ul className="space-y-1.5 border-t border-slate-200 px-4 py-3 text-sm text-slate-700">{item.reasons.map((reason, i) => (<li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" /><span>{reason}</span></li>))}</ul>
              </details>
            </CardContent>
          </Card>
          </motion.div>);
        })}
      </div>
    </main>
  );
}

export default function PlanPage() {
  return <Suspense fallback={<main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5"><Skeleton className="h-10 w-48" /><Skeleton className="mt-4 h-40 w-full" /></main>}><PlanContent /></Suspense>;
}
