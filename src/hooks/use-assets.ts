"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteAsset, deleteDamageMarker, fetchAsset, fetchAssets, insertAsset, insertDamageMarker } from "@/lib/api";
import type { Asset, DamageMarker } from "@/lib/types";

const keys = {
  all: ["assets"] as const,
  one: (id: string) => ["assets", id] as const,
};

export function useAssets() {
  return useQuery({ queryKey: keys.all, queryFn: fetchAssets });
}

export function useAsset(id: string) {
  return useQuery({ queryKey: keys.one(id), queryFn: () => fetchAsset(id), enabled: Boolean(id) });
}

export function useAddAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (asset: Asset) => insertAsset(asset),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useRemoveAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAsset(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useAddDamageMarker(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (marker: DamageMarker) => insertDamageMarker(assetId, marker),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useRemoveDamageMarker(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (markerId: string) => deleteDamageMarker(markerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}
