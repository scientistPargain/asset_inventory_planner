"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ConditionBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAssets } from "@/hooks/use-assets";
import { REFERENCE_DATE } from "@/lib/data";
import { formatDate } from "@/lib/format";

export default function AssetsPage() {
  const { data: assets, isLoading } = useAssets();
  const [q, setQ] = useState("");
  const [substation, setSubstation] = useState("all");
  const [condition, setCondition] = useState("all");

  const substations = useMemo(
    () => ["all", ...Array.from(new Set((assets ?? []).map((a) => a.substation))).sort()],
    [assets],
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return (assets ?? []).filter((a) => {
      if (substation !== "all" && a.substation !== substation) return false;
      if (condition !== "all" && a.condition !== condition) return false;
      if (!query) return true;
      const hay = `${a.id} ${a.name} ${a.assetType} ${a.substation} ${a.manufacturer} ${a.model}`.toLowerCase();
      return hay.includes(query);
    });
  }, [assets, q, substation, condition]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Inventory</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Substation assets</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Browse asset condition, age, and maintenance history. Select an asset for full details.
        </p>
      </div>

      <Card className="border-border/70">
        <CardHeader>
          <CardTitle className="text-xl">Asset inventory</CardTitle>
          <CardDescription>{filtered.length} asset{filtered.length === 1 ? "" : "s"} shown</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_220px_180px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, ID, type, manufacturer…" className="pl-9" />
            </div>
            <Select value={substation} onValueChange={(v) => setSubstation(v ?? "all")}>
              <SelectTrigger><SelectValue placeholder="Substation" /></SelectTrigger>
              <SelectContent>
                {substations.map((s) => (
                  <SelectItem key={s} value={s}>{s === "all" ? "All substations" : s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={condition} onValueChange={(v) => setCondition(v ?? "all")}>
              <SelectTrigger><SelectValue placeholder="Condition" /></SelectTrigger>
              <SelectContent>
                {["all", "Good", "Fair", "Poor", "Critical"].map((c) => (
                  <SelectItem key={c} value={c}>{c === "all" ? "All conditions" : c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Substation</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Last inspection</TableHead>
                  <TableHead className="text-right">Lead time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow><TableCell colSpan={7} className="text-muted-foreground">Loading assets…</TableCell></TableRow>
                )}
                {!isLoading && filtered.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-muted-foreground">No assets match the filters.</TableCell></TableRow>
                )}
                {filtered.map((a) => {
                  const age = new Date(REFERENCE_DATE).getFullYear() - new Date(a.installDate).getFullYear();
                  return (
                    <TableRow key={a.id}>
                      <TableCell>
                        <Link href={`/assets/${a.id}`} className="font-medium hover:text-primary hover:underline">
                          {a.name}
                        </Link>
                        <div className="text-xs text-muted-foreground font-mono">{a.id}</div>
                      </TableCell>
                      <TableCell>{a.substation}</TableCell>
                      <TableCell>{a.assetType}</TableCell>
                      <TableCell className="font-mono">{age} yr</TableCell>
                      <TableCell><ConditionBadge condition={a.condition} /></TableCell>
                      <TableCell>{formatDate(a.lastInspectionDate)}</TableCell>
                      <TableCell className="text-right font-mono">{a.leadTimeMonths} mo</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}


