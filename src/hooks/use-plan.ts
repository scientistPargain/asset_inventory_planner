"use client";

import { useMemo } from "react";
import { buildPlan } from "@/lib/scoring";
import { useAssets } from "./use-assets";

export function usePlan() {
  const { data: assets, isLoading } = useAssets();
  const data = useMemo(() => buildPlan(assets ?? []), [assets]);
  return { data, isLoading };
}
