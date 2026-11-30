"use client";

import { useMemo } from "react";
import { usePlan } from "@/hooks/usePlan";
import { useAssets } from "@/hooks/useAssets";
import { usePageShell } from "@/components/shell-context";
import { REFERENCE_DATE } from "@/helpers/data";
import { formatDate, formatUsd } from "@/helpers/format";
import { DEFAULT_WEIGHTS } from "@/helpers/scoring";

export default function ReportPage() {
  const { data: plan } = usePlan();
  const { data: assets } = useAssets();
  const actions = useMemo(() => <button onClick={() => window.print()} className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-[#1E40AF]">Print / Save PDF</button>, []);
  usePageShell("Report", actions);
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
          {plan.map((item, i) => (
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
              <span className="font-medium">{asset.name}</span> — {m.severity}: {m.note} {m.photoUrl ? `(Photo: ${m.photoUrl})` : ""}
            </div>
          ))}
          {(assets ?? []).every((a) => a.damageMarkers.length === 0) && <div className="text-muted-foreground print:text-black">No damage markers recorded.</div>}
        </div>
      </section>
    </main>
  );
}


