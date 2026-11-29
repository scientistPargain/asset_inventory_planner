"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText, RotateCcw, Wrench } from "lucide-react";
import { toast } from "sonner";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/usePlan";
import { useAddWorkOrder } from "@/hooks/useWorkOrders";
import { useAdmin } from "@/hooks/useAdmin";
import { REFERENCE_DATE } from "@/helpers/data";
import { formatDate, formatUsd } from "@/helpers/format";
import { DEFAULT_WEIGHTS } from "@/helpers/scoring";
import type { ScoringWeights } from "@/models/types";

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function PlanPage() {
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const { data: plan, isLoading } = usePlan(weights);
  const addWorkOrder = useAddWorkOrder();
  const { isAdmin } = useAdmin();
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const normalized = useMemo(() => {
    const n = { ...weights };
    (Object.keys(n) as (keyof ScoringWeights)[]).forEach((k) => { n[k] = Number((n[k] / total).toFixed(3)); });
    return n;
  }, [weights, total]);

  const setW = (k: keyof ScoringWeights, v: number) => setWeights((p) => ({ ...p, [k]: v }));

  const exportPlan = () => {
    const rows = [["Rank","Asset ID","Asset","Substation","Condition","Action","Priority Score","Suggested By","Order By","Replacement Cost","Lead Time Months","Reasons"]];
    plan.forEach((item, i) => rows.push([String(i+1), item.asset.id, item.asset.name, item.asset.substation, item.asset.condition, item.action, String(item.priorityScore), item.suggestedByDate, item.orderByDate ?? "", String(item.asset.replacementCostUsd), String(item.asset.leadTimeMonths), item.reasons.join(" | ")]));
    downloadCsv("asset-plan.csv", rows);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Prioritized plan</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Replacement &amp; maintenance plan</h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">Ranked by transparent scoring. Adjust weights to see how priorities change. Reference date: {formatDate(REFERENCE_DATE.toISOString())}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setWeights(DEFAULT_WEIGHTS)} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"><RotateCcw className="h-4 w-4" />Reset weights</button>
          <Link href="/report" className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"><FileText className="h-4 w-4" />Print report</Link>
          <button onClick={exportPlan} className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"><Download className="h-4 w-4" />Export CSV</button>
        </div>
      </div>

      <Card className="mb-6 border-border/70">
        <CardHeader><CardTitle className="text-lg">Planning inputs (weights)</CardTitle><CardDescription>Adjust factor importance. Weights are normalized automatically for scoring.</CardDescription></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-5">
          {([["condition","Condition"],["age","Age / life used"],["maintenance","Maintenance recency"],["criticality","Criticality"],["leadTime","Lead time"]] as [keyof ScoringWeights,string][]).map(([k,label]) => (
            <div key={k} className="rounded-md bg-muted/50 p-3">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
              <div className="mt-1 font-mono text-lg font-semibold">{Math.round(normalized[k]*100)}%</div>
              <input type="range" min={0} max={100} value={Math.round(weights[k]*100)} onChange={(e)=>setW(k, Number(e.target.value)/100)} className="mt-2 w-full accent-primary" />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading && <div className="space-y-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-44 w-full" />)}</div>}
        {plan?.map((item, index) => (
          <motion.div key={item.asset.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.04, 0.3) }}>
          <Card className="border-border/70">
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs text-muted-foreground">#{index + 1}</span><Link href={`/assets/${item.asset.id}`} className="font-heading text-xl font-semibold hover:text-primary hover:underline">{item.asset.name}</Link><ConditionBadge condition={item.asset.condition} /><ActionBadge action={item.action} /></div>
                  <div className="text-sm text-muted-foreground">{item.asset.substation} · {item.asset.assetType} · {item.asset.id} · Replacement {formatUsd(item.asset.replacementCostUsd)} · Lead time {item.asset.leadTimeMonths} mo</div>
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <div><span className="text-muted-foreground">Suggested by:</span> <span className="font-medium">{formatDate(item.suggestedByDate)}</span></div>
                    <div><span className="text-muted-foreground">Order by:</span> <span className="font-medium">{item.orderByDate ? formatDate(item.orderByDate) : "Not required now"}</span></div>
                    <div><span className="text-muted-foreground">Age / life used:</span> <span className="font-medium font-mono">{item.ageYears.toFixed(1)} yr / {Math.round(item.lifeConsumedPercent)}%</span></div>
                    <div><span className="text-muted-foreground">Last maintenance:</span> <span className="font-medium font-mono">{Math.round(item.monthsSinceMaintenance)} mo ago</span></div>
                  </div>
                </div>
                <div className="min-w-52 rounded-md border border-border/70 bg-muted/30 p-4"><div className="text-xs uppercase tracking-wider text-muted-foreground">Priority score</div><div className="mt-1 font-mono text-3xl font-semibold">{item.priorityScore}</div><Progress value={item.priorityScore} className="mt-3 h-2" /><button onClick={() => { if (!isAdmin) { toast.error("You must be an admin to perform this action."); return; } addWorkOrder.mutate({ id: `WO-${Date.now()}`, assetId: item.asset.id, title: `${item.action}: ${item.asset.name}`, action: item.action, status: "Open", dueDate: item.suggestedByDate, assignee: "", notes: item.reasons[0] ?? "", createdAt: new Date().toISOString() }, { onSuccess: () => toast.success("Work order created"), onError: (e) => toast.error(e.message) }); }} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium hover:bg-muted"><Wrench className="h-3.5 w-3.5" />Create work order</button></div>
              </div>
              <div className="mt-4 rounded-md bg-muted/40 p-4"><div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Why this ranking</div><ul className="space-y-1.5 text-sm text-foreground/90">{item.reasons.map((reason, i) => (<li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" /><span>{reason}</span></li>))}</ul></div>
            </CardContent>
          </Card>
          </motion.div>
        ))}
      </div>
    </main>
  );
}


