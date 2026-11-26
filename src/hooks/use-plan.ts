"use client";

import { useMemo } from "react";
import { buildPlan, DEFAULT_WEIGHTS } from "@/lib/scoring";
import type { ScoringWeights } from "@/lib/types";
import { useAssets } from "./use-assets";

export function usePlan(weights: ScoringWeights = DEFAULT_WEIGHTS) {
  const { data: assets, isLoading } = useAssets();
  const data = useMemo(() => buildPlan(assets ?? [], weights), [assets, weights]);
  return { data, isLoading };
}
