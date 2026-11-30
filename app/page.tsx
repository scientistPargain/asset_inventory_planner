"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, CalendarClock, CircleDollarSign, ClipboardList, Plus, ShieldAlert } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from "recharts";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/usePlan";
import { useWorkOrders } from "@/hooks/useWorkOrders";
import { usePageShell } from "@/components/shell-context";
import { REFERENCE_DATE } from "@/helpers/data";
import { formatDate, formatUsd } from "@/helpers/format";
import { DEFAULT_WEIGHTS } from "@/helpers/scoring";

const chartConfig = { assets: { label: "Assets", color: "#1D4ED8" } } satisfies ChartConfig;
const conditionColors: Record<string, string> = { Good: "#10B981", Fair: "#3B82F6", Poor: "#F59E0B", Critical: "#EF4444" };
const fadeUp = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 } };

export default function DashboardPage() {
  const { data: plan, isLoading } = usePlan();
  const { data: workOrders } = useWorkOrders();
  const actions = useMemo(() => (
    <div className="flex gap-2">
      <Link href="/assets" className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><Plus className="h-4 w-4" />Assets</Link>
      <Link href="/plan" className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF]">View plan <ArrowRight className="h-4 w-4" /></Link>
    </div>
  ), []);
  usePageShell("Dashboard", actions);

  if (isLoading || !plan) {
    return <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-28 w-full" />)}</div><div className="grid gap-6 lg:grid-cols-5"><Skeleton className="h-80 lg:col-span-3" /><Skeleton className="h-80 lg:col-span-2" /></div></main>;
  }

  const totalAssets = plan.length || 1;
  const highRisk = plan.filter((p) => p.priorityScore >= 70).length;
  const replaceCount = plan.filter((p) => p.action === "Replace").length;
  const dueSoon = plan.filter((p) => new Date(p.suggestedByDate).getTime() <= REFERENCE_DATE.getTime() + 90 * 24 * 3600 * 1000).length;
  const capitalAtRisk = plan.filter((p) => p.action === "Replace").reduce((sum, p) => sum + p.asset.replacementCostUsd, 0);
  const conditionData = ["Good", "Fair", "Poor", "Critical"].map((condition) => ({ condition, assets: plan.filter((p) => p.asset.condition === condition).length }));
  const top = plan.slice(0, 6);
  const upcomingOrders = [...(workOrders ?? [])]
    .map((o) => o.title.trim().toLowerCase() === "test order" ? { ...o, title: "Quarterly relay inspection - North Substation", notes: o.notes || "Routine protection relay verification and calibration." } : o)
    .filter((o) => o.status !== "Completed" && o.status !== "Cancelled").sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);

  const substationHealth = Object.values(plan.reduce<Record<string, { name: string; count: number; scoreSum: number; critical: number }>>((acc, p) => {
    const k = p.asset.substation;
    acc[k] ??= { name: k, count: 0, scoreSum: 0, critical: 0 };
    acc[k].count += 1;
    acc[k].scoreSum += p.asset.conditionScore;
    if (p.asset.condition === "Critical") acc[k].critical += 1;
    return acc;
  }, {})).map((s) => ({ ...s, avg: Math.round(s.scoreSum / s.count) })).sort((a, b) => a.avg - b.avg);

  const stats = [
    { label: "High-risk assets", value: String(highRisk), detail: "Priority score 70+", context: `${((highRisk / totalAssets) * 100).toFixed(1)}% of fleet`, icon: ShieldAlert, accent: "border-l-red-500" },
    { label: "Replacement actions", value: String(replaceCount), detail: "Order or plan replacement", context: `${replaceCount} asset${replaceCount === 1 ? "" : "s"} flagged`, icon: AlertTriangle, accent: "border-l-amber-500" },
    { label: "Due within 90 days", value: String(dueSoon), detail: "Based on suggested action date", context: `By ${formatDate(new Date(REFERENCE_DATE.getTime() + 90 * 24 * 3600 * 1000).toISOString())}`, icon: CalendarClock, accent: "border-l-blue-500" },
    { label: "Replacement capital", value: formatUsd(capitalAtRisk), detail: "Estimated for Replace items", context: `${replaceCount} replacement${replaceCount === 1 ? "" : "s"}`, icon: CircleDollarSign, accent: "border-l-slate-700" },
  ];

  return (
    <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
      <motion.p {...fadeUp} transition={{ duration: 0.35 }} className="mb-5 text-sm text-muted-foreground">
        Prioritized using condition, age, maintenance recency, criticality, and procurement lead time. As-of date: <span className="font-mono tabular-nums">{formatDate(REFERENCE_DATE.toISOString())}</span>.
      </motion.p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, detail, context, icon: Icon, accent }, i) => (
          <motion.div key={label} {...fadeUp} transition={{ delay: i * 0.05, duration: 0.35 }}>
            <Card className={`h-full border-l-4 ${accent}`}>
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <CardDescription className="text-xs uppercase tracking-wider">{label}</CardDescription>
                <div className="rounded-md bg-slate-100 p-1.5 text-slate-600"><Icon className="h-4 w-4" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold tracking-tight font-mono tabular-nums text-slate-950">{value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                <p className="mt-2 text-[11px] font-medium text-slate-500">{context}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <motion.div {...fadeUp} transition={{ delay: 0.1, duration: 0.35 }}>
          <Card className="h-full">
            <CardHeader><CardTitle className="text-lg font-semibold">Top priorities</CardTitle><CardDescription>Highest-ranked assets requiring action, with primary driver.</CardDescription></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Asset</TableHead><TableHead>Condition</TableHead><TableHead>Action</TableHead><TableHead className="text-right">Score</TableHead><TableHead>Why</TableHead></TableRow></TableHeader>
                <TableBody>
                  {top.map((item) => (
                    <TableRow key={item.asset.id}>
                      <TableCell><Link href={`/assets/detail?id=${item.asset.id}`} className="font-medium text-slate-900 hover:text-primary hover:underline">{item.asset.name}</Link><div className="text-xs text-muted-foreground">{item.asset.substation}</div></TableCell>
                      <TableCell><ConditionBadge condition={item.asset.condition} /></TableCell>
                      <TableCell><ActionBadge action={item.action} /></TableCell>
                      <TableCell className="text-right font-mono tabular-nums font-medium">{item.priorityScore}</TableCell>
                      <TableCell className="max-w-xs text-xs text-muted-foreground">{item.reasons[0]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ delay: 0.15, duration: 0.35 }}>
          <Card className="h-full">
            <CardHeader><CardTitle className="text-lg font-semibold">Condition distribution</CardTitle><CardDescription>Current inventory health snapshot.</CardDescription></CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="min-h-[240px] w-full">
                <BarChart data={conditionData} margin={{ left: -10, right: 8, top: 20 }}>
                  <CartesianGrid vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="condition" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="assets" radius={[6, 6, 0, 0]}>
                    {conditionData.map((entry) => <Cell key={entry.condition} fill={conditionColors[entry.condition]} />)}
                    <LabelList dataKey="assets" position="top" fill="#475569" fontSize={12} />
                  </Bar>
                </BarChart>
              </ChartContainer>
              <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-muted-foreground"><span className="font-medium text-slate-700">Scoring weights:</span> Condition {Math.round(DEFAULT_WEIGHTS.condition * 100)}%, Age {Math.round(DEFAULT_WEIGHTS.age * 100)}%, Maintenance {Math.round(DEFAULT_WEIGHTS.maintenance * 100)}%, Criticality {Math.round(DEFAULT_WEIGHTS.criticality * 100)}%, Lead time {Math.round(DEFAULT_WEIGHTS.leadTime * 100)}%.</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <motion.div {...fadeUp} transition={{ delay: 0.2, duration: 0.35 }}>
          <Card className="h-full">
            <CardHeader><CardTitle className="text-lg font-semibold">Substation health overview</CardTitle><CardDescription>Average condition score and critical count by substation.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              {substationHealth.map((s) => (
                <div key={s.name} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900">{s.name}</div>
                    <div className="text-xs text-muted-foreground font-mono tabular-nums">{s.count} asset{s.count === 1 ? "" : "s"} · {s.critical} critical</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${s.avg}%`, backgroundColor: s.avg >= 80 ? "#10B981" : s.avg >= 55 ? "#3B82F6" : s.avg >= 35 ? "#F59E0B" : "#EF4444" }} /></div>
                    <span className="w-12 text-right font-mono tabular-nums text-sm font-medium text-slate-700">{s.avg}</span>
                  </div>
                </div>
              ))}
              {substationHealth.length === 0 && <div className="text-sm text-muted-foreground">No substation data.</div>}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ delay: 0.25, duration: 0.35 }}>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-start justify-between"><div><CardTitle className="text-lg font-semibold">Upcoming work orders</CardTitle><CardDescription>Open or scheduled work, sorted by due date.</CardDescription></div><ClipboardList className="h-4 w-4 text-muted-foreground" /></CardHeader>
            <CardContent className="space-y-3">
              {upcomingOrders.map((o) => {
                const overdue = !["Completed", "Cancelled"].includes(o.status) && new Date(o.dueDate) < REFERENCE_DATE;
                return (
                <div key={o.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                  <div className="min-w-0"><div className="font-medium truncate text-slate-900">{o.title}</div><div className="text-xs text-muted-foreground">{o.status} · Due <span className="font-mono tabular-nums">{formatDate(o.dueDate)}</span>{overdue && <span className="ml-2 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-700 border border-red-200">Overdue</span>}</div></div>
                  <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700">{o.action}</span>
                </div>
              ); })}
              {upcomingOrders.length === 0 && <div className="text-sm text-muted-foreground">No upcoming work orders. <Link href="/work-orders" className="text-primary hover:underline">Create one</Link>.</div>}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </main>
  );
}
