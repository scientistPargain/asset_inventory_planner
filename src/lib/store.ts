"use client";

import { create } from "zustand";
import { assets as seedAssets } from "./data";
import type { Asset, DamageMarker } from "./types";

interface AssetStore {
  assets: Asset[];
  addAsset: (asset: Asset) => void;
  removeAsset: (id: string) => void;
  addDamageMarker: (assetId: string, marker: DamageMarker) => void;
  removeDamageMarker: (assetId: string, markerId: string) => void;
}

export const useAssetStore = create<AssetStore>((set) => ({
  assets: seedAssets,
  addAsset: (asset) => set((s) => ({ assets: [asset, ...s.assets] })),
  removeAsset: (id) => set((s) => ({ assets: s.assets.filter((a) => a.id !== id) })),
  addDamageMarker: (assetId, marker) =>
    set((s) => ({
      assets: s.assets.map((a) =>
        a.id === assetId ? { ...a, damageMarkers: [...a.damageMarkers, marker] } : a,
      ),
    })),
  removeDamageMarker: (assetId, markerId) =>
    set((s) => ({
      assets: s.assets.map((a) =>
        a.id === assetId
          ? { ...a, damageMarkers: a.damageMarkers.filter((m) => m.id !== markerId) }
          : a,
      ),
    })),
}));

export function getAssetsSnapshot(): Asset[] {
  return useAssetStore.getState().assets;
}
