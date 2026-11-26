"use client";

import Link from "next/link";
import { Suspense, use, useMemo } from "react";
import { ArrowLeft, Calendar, Clock, Wrench } from "lucide-react";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAsset } from "@/hooks/use-assets";
import { buildPlanItem } from "@/lib/scoring";
import { formatDate, formatUsd } from "@/lib/format";

function AssetDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: asset, isLoading } = useAsset(id);
  const planItem = useMemo(() => (asset ? buildPlanItem(asset) : null), [asset]);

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
            <div><div className="text-muted-foreground">Last inspection</div><div className="font-medium">{formatDate(asset.lastInspectionDate)}</div></div>
            <div><div className="text-muted-foreground">Suggested action by</div><div className="font-medium">{formatDate(planItem.suggestedByDate)}</div></div>
            <div className="sm:col-span-2"><div className="text-muted-foreground">Notes</div><div className="font-medium">{asset.notes}</div></div>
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
