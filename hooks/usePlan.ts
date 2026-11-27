"use client";

import { useMemo } from "react";
import { buildPlan, DEFAULT_WEIGHTS } from "@/helpers/scoring";
import type { ScoringWeights } from "@/models/types";
import { useAssets } from "./useAssets";

export function usePlan(weights: ScoringWeights = DEFAULT_WEIGHTS) {
  const { data: assets, isLoading } = useAssets();
  const data = useMemo(() => buildPlan(assets ?? [], weights), [assets, weights]);
  return { data, isLoading };
}


