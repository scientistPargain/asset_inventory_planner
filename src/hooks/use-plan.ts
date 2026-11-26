"use client";

import { useQuery } from "@tanstack/react-query";
import { assets } from "@/lib/data";
import { buildPlan } from "@/lib/scoring";
import type { PlanItem } from "@/lib/types";

function getPlan(): Promise<PlanItem[]> {
  return Promise.resolve(buildPlan(assets));
}

export function usePlan() {
  return useQuery({
    queryKey: ["plan"],
    queryFn: getPlan,
  });
}
