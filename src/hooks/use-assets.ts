"use client";

import { useAssetStore } from "@/lib/store";
import type { Asset } from "@/lib/types";

export function useAssets() {
  const assets = useAssetStore((s) => s.assets);
  return { data: assets as Asset[], isLoading: false };
}

export function useAsset(id: string) {
  const asset = useAssetStore((s) => s.assets.find((a) => a.id === id));
  return { data: asset as Asset | undefined, isLoading: false };
}
