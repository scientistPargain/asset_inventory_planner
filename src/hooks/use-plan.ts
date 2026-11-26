"use client";

import { useMemo } from "react";
import { useAssetStore } from "@/lib/store";
import { buildPlan } from "@/lib/scoring";

export function usePlan() {
  const assets = useAssetStore((s) => s.assets);
  const data = useMemo(() => buildPlan(assets), [assets]);
  return { data, isLoading: false };
}
