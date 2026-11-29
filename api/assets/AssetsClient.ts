import { supabase } from "@/supabase/client";
import type { Asset, DamageMarker, MaintenanceRecord } from "@/models/types";
import type { IAssetsClient } from "./IAssetsClient";
import { logAudit } from "@/api/audit/AuditClient";

type AssetRow = {
  id: string;
  name: string;
  asset_type: Asset["assetType"];
  substation: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  install_date: string;
  expected_life_years: number;
  condition: Asset["condition"];
  condition_score: number;
  criticality: Asset["criticality"];
  replacement_cost_usd: number | string;
  lead_time_months: number;
  last_inspection_date: string;
  notes: string;
  maintenance_records: Array<{
    id: string;
    asset_id: string;
    date: string;
    type: MaintenanceRecord["type"];
    summary: string;
    findings: string;
    cost_usd: number | string;
    downtime_hours: number | string;
    technician: string;
  }>;
  damage_markers: Array<{
    id: string;
    asset_id: string;
    position_x: number;
    position_y: number;
    position_z: number;
    note: string;
    severity: DamageMarker["severity"];
    status?: "Open" | "Resolved";
    created_at: string;
    resolved_at?: string | null;
    photo_url?: string;
    photo_urls?: string[];
  }>;
};

function mapAsset(row: AssetRow): Asset {
  return {
    id: row.id,
    name: row.name,
    assetType: row.asset_type,
    substation: row.substation,
    manufacturer: row.manufacturer,
    model: row.model,
    serialNumber: row.serial_number,
    installDate: row.install_date,
    expectedLifeYears: row.expected_life_years,
    condition: row.condition,
    conditionScore: row.condition_score,
    criticality: row.criticality,
    replacementCostUsd: Number(row.replacement_cost_usd),
    leadTimeMonths: row.lead_time_months,
    lastInspectionDate: row.last_inspection_date,
    notes: row.notes,
    damageMarkers: (row.damage_markers ?? []).map((m) => {
      const photos = (m.photo_urls?.length ? m.photo_urls : m.photo_url ? [m.photo_url] : []).filter(Boolean);
      return {
        id: m.id,
        position: [m.position_x, m.position_y, m.position_z],
        note: m.note,
        severity: m.severity,
        status: m.status ?? "Open",
        createdAt: m.created_at,
        resolvedAt: m.resolved_at ?? undefined,
        photoUrl: photos[0] ?? "",
        photoUrls: photos,
      };
    }),
    maintenanceHistory: (row.maintenance_records ?? []).map((m) => ({
      id: m.id,
      date: m.date,
      type: m.type,
      summary: m.summary,
      findings: m.findings,
      costUsd: Number(m.cost_usd),
      downtimeHours: Number(m.downtime_hours),
      technician: m.technician,
    })),
  };
}

const ASSET_SELECT = "*, maintenance_records(*), damage_markers(*)";

export class AssetsClient implements IAssetsClient {
  async fetchAssets(): Promise<Asset[]> {
    const { data, error } = await supabase.from("assets").select(ASSET_SELECT).order("name");
    if (error) throw error;
    return (data as AssetRow[]).map(mapAsset);
  }

  async fetchAsset(id: string): Promise<Asset | undefined> {
    const { data, error } = await supabase.from("assets").select(ASSET_SELECT).eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? mapAsset(data as AssetRow) : undefined;
  }

  async insertAsset(asset: Asset): Promise<void> {
    const { error } = await supabase.from("assets").insert({
      id: asset.id,
      name: asset.name,
      asset_type: asset.assetType,
      substation: asset.substation,
      manufacturer: asset.manufacturer,
      model: asset.model,
      serial_number: asset.serialNumber,
      install_date: asset.installDate,
      expected_life_years: asset.expectedLifeYears,
      condition: asset.condition,
      condition_score: asset.conditionScore,
      criticality: asset.criticality,
      replacement_cost_usd: asset.replacementCostUsd,
      lead_time_months: asset.leadTimeMonths,
      last_inspection_date: asset.lastInspectionDate,
      notes: asset.notes,
    });
    if (error) throw error;
    await logAudit("create", "asset", asset.id, { name: asset.name });
  }

  async deleteAsset(id: string): Promise<void> {
    const { error } = await supabase.from("assets").delete().eq("id", id);
    if (error) throw error;
    await logAudit("delete", "asset", id);
  }

  async updateAsset(asset: Asset): Promise<void> {
    const { error } = await supabase.from("assets").update({
      name: asset.name,
      asset_type: asset.assetType,
      substation: asset.substation,
      manufacturer: asset.manufacturer,
      model: asset.model,
      serial_number: asset.serialNumber,
      install_date: asset.installDate,
      expected_life_years: asset.expectedLifeYears,
      condition: asset.condition,
      condition_score: asset.conditionScore,
      criticality: asset.criticality,
      replacement_cost_usd: asset.replacementCostUsd,
      lead_time_months: asset.leadTimeMonths,
      last_inspection_date: asset.lastInspectionDate,
      notes: asset.notes,
    }).eq("id", asset.id);
    if (error) throw error;
    await logAudit("update", "asset", asset.id, { name: asset.name });
  }

  async insertDamageMarker(assetId: string, marker: DamageMarker): Promise<void> {
    const photos = (marker.photoUrls ?? (marker.photoUrl ? [marker.photoUrl] : [])).filter(Boolean).slice(0, 3);
    const { error } = await supabase.from("damage_markers").insert({
      id: marker.id,
      asset_id: assetId,
      position_x: marker.position[0],
      position_y: marker.position[1],
      position_z: marker.position[2],
      note: marker.note,
      severity: marker.severity,
      status: marker.status ?? "Open",
      created_at: marker.createdAt,
      resolved_at: marker.resolvedAt ?? null,
      photo_url: photos[0] ?? "",
      photo_urls: photos,
    });
    if (error) throw error;
    await logAudit("create", "damage_marker", marker.id, { assetId });
  }

  async updateDamageMarker(marker: DamageMarker): Promise<void> {
    const photos = (marker.photoUrls ?? (marker.photoUrl ? [marker.photoUrl] : [])).filter(Boolean).slice(0, 3);
    const { error } = await supabase.from("damage_markers").update({
      note: marker.note,
      severity: marker.severity,
      status: marker.status,
      resolved_at: marker.resolvedAt ?? null,
      photo_url: photos[0] ?? "",
      photo_urls: photos,
    }).eq("id", marker.id);
    if (error) throw error;
    await logAudit("update", "damage_marker", marker.id, { status: marker.status });
  }

  async deleteDamageMarker(markerId: string): Promise<void> {
    const { error } = await supabase.from("damage_markers").delete().eq("id", markerId);
    if (error) throw error;
    await logAudit("delete", "damage_marker", markerId);
  }

  async insertMaintenanceRecord(assetId: string, m: MaintenanceRecord): Promise<void> {
    const { error } = await supabase.from("maintenance_records").insert({
      id: m.id,
      asset_id: assetId,
      date: m.date,
      type: m.type,
      summary: m.summary,
      findings: m.findings,
      cost_usd: m.costUsd,
      downtime_hours: m.downtimeHours,
      technician: m.technician,
    });
    if (error) throw error;
    await logAudit("create", "maintenance_record", m.id, { assetId });
  }

  async updateMaintenanceRecord(m: MaintenanceRecord): Promise<void> {
    const { error } = await supabase.from("maintenance_records").update({
      date: m.date,
      type: m.type,
      summary: m.summary,
      findings: m.findings,
      cost_usd: m.costUsd,
      downtime_hours: m.downtimeHours,
      technician: m.technician,
    }).eq("id", m.id);
    if (error) throw error;
    await logAudit("update", "maintenance_record", m.id);
  }

  async deleteMaintenanceRecord(id: string): Promise<void> {
    const { error } = await supabase.from("maintenance_records").delete().eq("id", id);
    if (error) throw error;
    await logAudit("delete", "maintenance_record", id);
  }
}

export const assetsClient = new AssetsClient();
