"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, CalendarClock, CircleDollarSign, ClipboardList, Plus, ShieldAlert, Wrench } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/usePlan";
import { useWorkOrders } from "@/hooks/useWorkOrders";
import { REFERENCE_DATE } from "@/helpers/data";
import { formatDate, formatUsd } from "@/helpers/format";
import { DEFAULT_WEIGHTS } from "@/helpers/scoring";

const chartConfig = { assets: { label: "Assets", color: "var(--color-primary)" } } satisfies ChartConfig;
const fadeUp = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 } };

export default function DashboardPage() {
  const { data: plan, isLoading } = usePlan();
  const { data: workOrders } = useWorkOrders();

  if (isLoading || !plan) {
    return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 space-y-6"><Skeleton className="h-4 w-40" /><Skeleton className="h-10 w-96 max-w-full" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-28 w-full" />)}</div><div className="grid gap-6 lg:grid-cols-5"><Skeleton className="h-80 lg:col-span-3" /><Skeleton className="h-80 lg:col-span-2" /></div></main>;
  }

  const highRisk = plan.filter((p) => p.priorityScore >= 70).length;
  const replaceCount = plan.filter((p) => p.action === "Replace").length;
  const dueSoon = plan.filter((p) => new Date(p.suggestedByDate).getTime() <= REFERENCE_DATE.getTime() + 90 * 24 * 3600 * 1000).length;
  const capitalAtRisk = plan.filter((p) => p.action === "Replace").reduce((sum, p) => sum + p.asset.replacementCostUsd, 0);
  const conditionData = ["Good", "Fair", "Poor", "Critical"].map((condition) => ({ condition, assets: plan.filter((p) => p.asset.condition === condition).length }));
  const top = plan.slice(0, 5);
  const urgent = plan.filter((p) => p.asset.condition === "Critical" || p.priorityScore >= 80).slice(0, 4);
  const upcomingOrders = [...(workOrders ?? [])].filter((o) => o.status !== "Completed" && o.status !== "Cancelled").sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);

  const stats = [
    { label: "High-risk assets", value: String(highRisk), detail: "Priority score 70+", icon: ShieldAlert },
    { label: "Replacement actions", value: String(replaceCount), detail: "Order or plan replacement", icon: AlertTriangle },
    { label: "Due within 90 days", value: String(dueSoon), detail: "Based on suggested action date", icon: CalendarClock },
    { label: "Replacement capital", value: formatUsd(capitalAtRisk), detail: "Estimated for Replace items", icon: CircleDollarSign },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <motion.div {...fadeUp} transition={{ duration: 0.35 }} className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Substation planning overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Asset health &amp; replacement plan</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Prioritized using condition, age, maintenance recency, criticality, and procurement lead time. Reference date: {formatDate(REFERENCE_DATE.toISOString())}.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/assets" className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"><Plus className="h-4 w-4" />Assets</Link>
          <Link href="/plan" className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">View plan <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, detail, icon: Icon }, i) => (
          <motion.div key={label} {...fadeUp} transition={{ delay: i * 0.05, duration: 0.35 }}>
            <Card className="border-border/70 h-full transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-start justify-between pb-2"><CardDescription className="text-xs uppercase tracking-wider">{label}</CardDescription><Icon className="h-4 w-4 text-muted-foreground" /></CardHeader>
              <CardContent><div className="text-2xl font-semibold tracking-tight font-mono">{value}</div><p className="mt-1 text-xs text-muted-foreground">{detail}</p></CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <motion.div {...fadeUp} transition={{ delay: 0.1, duration: 0.35 }}>
          <Card className="border-border/70 h-full">
            <CardHeader><CardTitle className="text-xl">Top priorities</CardTitle><CardDescription>Highest-ranked assets with the reason they need attention.</CardDescription></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Asset</TableHead><TableHead>Condition</TableHead><TableHead>Action</TableHead><TableHead className="text-right">Score</TableHead><TableHead>Why</TableHead></TableRow></TableHeader>
                <TableBody>
                  {top.map((item) => (
                    <TableRow key={item.asset.id}>
                      <TableCell><Link href={`/assets/${item.asset.id}`} className="font-medium hover:text-primary hover:underline">{item.asset.name}</Link><div className="text-xs text-muted-foreground">{item.asset.substation}</div></TableCell>
                      <TableCell><ConditionBadge condition={item.asset.condition} /></TableCell>
                      <TableCell><ActionBadge action={item.action} /></TableCell>
                      <TableCell className="text-right font-mono">{item.priorityScore}</TableCell>
                      <TableCell className="max-w-xs text-xs text-muted-foreground">{item.reasons[0]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ delay: 0.15, duration: 0.35 }}>
          <Card className="border-border/70 h-full">
            <CardHeader><CardTitle className="text-xl">Condition distribution</CardTitle><CardDescription>Current inventory health snapshot.</CardDescription></CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="min-h-[240px] w-full">
                <BarChart data={conditionData} margin={{ left: -10, right: 8, top: 8 }}>
                  <CartesianGrid vertical={false} /><XAxis dataKey="condition" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="assets" fill="var(--color-assets)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
              <div className="mt-4 rounded-md bg-muted/50 p-3 text-xs text-muted-foreground"><span className="font-medium text-foreground">Scoring weights:</span> Condition {Math.round(DEFAULT_WEIGHTS.condition * 100)}%, Age {Math.round(DEFAULT_WEIGHTS.age * 100)}%, Maintenance {Math.round(DEFAULT_WEIGHTS.maintenance * 100)}%, Criticality {Math.round(DEFAULT_WEIGHTS.criticality * 100)}%, Lead time {Math.round(DEFAULT_WEIGHTS.leadTime * 100)}%.</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <motion.div {...fadeUp} transition={{ delay: 0.2, duration: 0.35 }}>
          <Card className="border-border/70 h-full">
            <CardHeader className="flex flex-row items-start justify-between"><div><CardTitle className="text-xl">Needs attention</CardTitle><CardDescription>Critical or highest-priority assets.</CardDescription></div><Wrench className="h-4 w-4 text-muted-foreground" /></CardHeader>
            <CardContent className="space-y-3">
              {urgent.map((item) => (
                <Link key={item.asset.id} href={`/assets/${item.asset.id}`} className="flex items-center justify-between gap-3 rounded-md border border-border/60 p-3 transition-colors hover:bg-muted/30">
                  <div className="min-w-0"><div className="font-medium truncate">{item.asset.name}</div><div className="text-xs text-muted-foreground truncate">{item.reasons[0]}</div></div>
                  <div className="flex items-center gap-2 shrink-0"><ConditionBadge condition={item.asset.condition} /><span className="font-mono text-sm">{item.priorityScore}</span></div>
                </Link>
              ))}
              {urgent.length === 0 && <div className="text-sm text-muted-foreground">No critical assets right now.</div>}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ delay: 0.25, duration: 0.35 }}>
          <Card className="border-border/70 h-full">
            <CardHeader className="flex flex-row items-start justify-between"><div><CardTitle className="text-xl">Upcoming work orders</CardTitle><CardDescription>Open or scheduled work, sorted by due date.</CardDescription></div><ClipboardList className="h-4 w-4 text-muted-foreground" /></CardHeader>
            <CardContent className="space-y-3">
              {upcomingOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-3 rounded-md border border-border/60 p-3">
                  <div className="min-w-0"><div className="font-medium truncate">{o.title}</div><div className="text-xs text-muted-foreground">{o.status} · Due {formatDate(o.dueDate)}</div></div>
                  <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-[11px] font-medium">{o.action}</span>
                </div>
              ))}
              {upcomingOrders.length === 0 && <div className="text-sm text-muted-foreground">No upcoming work orders. <Link href="/work-orders" className="text-primary hover:underline">Create one</Link>.</div>}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </main>
  );
}
