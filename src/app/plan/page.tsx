"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ActionBadge, ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { usePlan } from "@/hooks/use-plan";
import { REFERENCE_DATE } from "@/lib/data";
import { formatDate, formatUsd } from "@/lib/format";
import { DEFAULT_WEIGHTS } from "@/lib/scoring";

export default function PlanPage() {
  const { data: plan, isLoading } = usePlan();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Prioritized plan</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Replacement &amp; maintenance plan</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Ranked by transparent scoring. Each item explains why it was prioritized, what action to take, and when to act. Reference date: {formatDate(REFERENCE_DATE.toISOString())}.
        </p>
      </div>

      <Card className="mb-6 border-border/70">
        <CardHeader>
          <CardTitle className="text-lg">How ranking works</CardTitle>
          <CardDescription>Priority score is 0–100 (higher = more urgent). Lead-time pressure adds urgency when remaining life is close to procurement time.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-5">
          {[
            ["Condition", DEFAULT_WEIGHTS.condition],
            ["Age / life used", DEFAULT_WEIGHTS.age],
            ["Maintenance recency", DEFAULT_WEIGHTS.maintenance],
            ["Criticality", DEFAULT_WEIGHTS.criticality],
            ["Lead time", DEFAULT_WEIGHTS.leadTime],
          ].map(([label, weight]) => (
            <div key={String(label)} className="rounded-md bg-muted/50 p-3">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
              <div className="mt-1 font-mono text-lg font-semibold">{Math.round(Number(weight) * 100)}%</div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading && <div className="text-muted-foreground">Loading plan…</div>}
        {plan?.map((item, index) => (
          <motion.div key={item.asset.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.04, 0.3) }}>
          <Card className="border-border/70">
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">#{index + 1}</span>
                    <Link href={`/assets/${item.asset.id}`} className="font-heading text-xl font-semibold hover:text-primary hover:underline">
                      {item.asset.name}
                    </Link>
                    <ConditionBadge condition={item.asset.condition} />
                    <ActionBadge action={item.action} />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {item.asset.substation} · {item.asset.assetType} · {item.asset.id} · Replacement {formatUsd(item.asset.replacementCostUsd)} · Lead time {item.asset.leadTimeMonths} mo
                  </div>
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <div><span className="text-muted-foreground">Suggested by:</span> <span className="font-medium">{formatDate(item.suggestedByDate)}</span></div>
                    <div><span className="text-muted-foreground">Order by:</span> <span className="font-medium">{item.orderByDate ? formatDate(item.orderByDate) : "Not required now"}</span></div>
                    <div><span className="text-muted-foreground">Age / life used:</span> <span className="font-medium font-mono">{item.ageYears.toFixed(1)} yr / {Math.round(item.lifeConsumedPercent)}%</span></div>
                    <div><span className="text-muted-foreground">Last maintenance:</span> <span className="font-medium font-mono">{Math.round(item.monthsSinceMaintenance)} mo ago</span></div>
                  </div>
                </div>
                <div className="min-w-52 rounded-md border border-border/70 bg-muted/30 p-4">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Priority score</div>
                  <div className="mt-1 font-mono text-3xl font-semibold">{item.priorityScore}</div>
                  <Progress value={item.priorityScore} className="mt-3 h-2" />
                </div>
              </div>

              <div className="mt-4 rounded-md bg-muted/40 p-4">
                <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Why this ranking</div>
                <ul className="space-y-1.5 text-sm text-foreground/90">
                  {item.reasons.map((reason, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
