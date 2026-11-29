import type { Asset, DamageMarker, MaintenanceRecord } from "@/models/types";

export interface IAssetsClient {
  fetchAssets: () => Promise<Asset[]>;
  fetchAsset: (id: string) => Promise<Asset | undefined>;
  insertAsset: (asset: Asset) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  updateAsset: (asset: Asset) => Promise<void>;
  insertDamageMarker: (assetId: string, marker: DamageMarker) => Promise<void>;
  updateDamageMarker: (marker: DamageMarker) => Promise<void>;
  deleteDamageMarker: (markerId: string) => Promise<void>;
  insertMaintenanceRecord: (assetId: string, m: MaintenanceRecord) => Promise<void>;
  updateMaintenanceRecord: (m: MaintenanceRecord) => Promise<void>;
  deleteMaintenanceRecord: (id: string) => Promise<void>;
}
