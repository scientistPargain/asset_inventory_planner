"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { assetsClient } from "@/api/assets/AssetsClient";
import type { Asset, DamageMarker, MaintenanceRecord } from "@/models/types";

const keys = {
  all: ["assets"] as const,
  one: (id: string) => ["assets", id] as const,
};

export function useAssets(enabled = true) {
  return useQuery({ queryKey: keys.all, queryFn: () => assetsClient.fetchAssets(), enabled });
}

export function useAsset(id: string) {
  return useQuery({ queryKey: keys.one(id), queryFn: () => assetsClient.fetchAsset(id), enabled: Boolean(id) });
}

export function useAddAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (asset: Asset) => assetsClient.insertAsset(asset),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useRemoveAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assetsClient.deleteAsset(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useAddDamageMarker(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (marker: DamageMarker) => assetsClient.insertDamageMarker(assetId, marker),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useUpdateDamageMarker(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (marker: DamageMarker) => assetsClient.updateDamageMarker(marker),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useRemoveDamageMarker(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (markerId: string) => assetsClient.deleteDamageMarker(markerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useUpdateAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (asset: Asset) => assetsClient.updateAsset(asset),
    onSuccess: (_d, asset) => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(asset.id) });
    },
  });
}

export function useAddMaintenanceRecord(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (m: MaintenanceRecord) => assetsClient.insertMaintenanceRecord(assetId, m),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useUpdateMaintenanceRecord(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (m: MaintenanceRecord) => assetsClient.updateMaintenanceRecord(m),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useDeleteMaintenanceRecord(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assetsClient.deleteMaintenanceRecord(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}
