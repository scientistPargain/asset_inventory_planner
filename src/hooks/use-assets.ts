"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteAsset, deleteDamageMarker, deleteMaintenanceRecord, fetchAsset, fetchAssets, insertAsset, insertDamageMarker, insertMaintenanceRecord, updateAsset, updateMaintenanceRecord } from "@/lib/api";
import type { Asset, DamageMarker, MaintenanceRecord } from "@/lib/types";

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

export function useUpdateAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (asset: Asset) => updateAsset(asset),
    onSuccess: (_d, asset) => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(asset.id) });
    },
  });
}

export function useAddMaintenanceRecord(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (m: MaintenanceRecord) => insertMaintenanceRecord(assetId, m),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useUpdateMaintenanceRecord(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (m: MaintenanceRecord) => updateMaintenanceRecord(m),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}

export function useDeleteMaintenanceRecord(assetId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMaintenanceRecord(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.one(assetId) });
    },
  });
}
