import { supabase } from "./supabase";
import type { Asset, DamageMarker, MaintenanceRecord, WorkOrder } from "./types";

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
    created_at: string;
    photo_url?: string;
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
    damageMarkers: (row.damage_markers ?? []).map((m) => ({
      id: m.id,
      position: [m.position_x, m.position_y, m.position_z],
      note: m.note,
      severity: m.severity,
      createdAt: m.created_at,
      photoUrl: m.photo_url ?? "",
    })),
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

export async function fetchAssets(): Promise<Asset[]> {
  const { data, error } = await supabase.from("assets").select(ASSET_SELECT).order("name");
  if (error) throw error;
  return (data as AssetRow[]).map(mapAsset);
}

export async function fetchAsset(id: string): Promise<Asset | undefined> {
  const { data, error } = await supabase.from("assets").select(ASSET_SELECT).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapAsset(data as AssetRow) : undefined;
}

export async function insertAsset(asset: Asset): Promise<void> {
  const { error: assetError } = await supabase.from("assets").insert({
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
  if (assetError) throw assetError;
}

export async function deleteAsset(id: string): Promise<void> {
  const { error } = await supabase.from("assets").delete().eq("id", id);
  if (error) throw error;
}

export async function insertDamageMarker(assetId: string, marker: DamageMarker): Promise<void> {
  const { error } = await supabase.from("damage_markers").insert({
    id: marker.id,
    asset_id: assetId,
    position_x: marker.position[0],
    position_y: marker.position[1],
    position_z: marker.position[2],
    note: marker.note,
    severity: marker.severity,
    created_at: marker.createdAt,
    photo_url: marker.photoUrl ?? "",
  });
  if (error) throw error;
}

export async function deleteDamageMarker(markerId: string): Promise<void> {
  const { error } = await supabase.from("damage_markers").delete().eq("id", markerId);
  if (error) throw error;
}

export async function updateAsset(asset: Asset): Promise<void> {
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
}

export async function insertMaintenanceRecord(assetId: string, m: MaintenanceRecord): Promise<void> {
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
}

export async function updateMaintenanceRecord(m: MaintenanceRecord): Promise<void> {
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
}

export async function deleteMaintenanceRecord(id: string): Promise<void> {
  const { error } = await supabase.from("maintenance_records").delete().eq("id", id);
  if (error) throw error;
}

type WorkOrderRow = { id: string; asset_id: string; title: string; action: WorkOrder["action"]; status: WorkOrder["status"]; due_date: string; assignee: string; notes: string; created_at: string };
function mapWorkOrder(r: WorkOrderRow): WorkOrder { return { id: r.id, assetId: r.asset_id, title: r.title, action: r.action, status: r.status, dueDate: r.due_date, assignee: r.assignee, notes: r.notes, createdAt: r.created_at }; }

export async function fetchWorkOrders(): Promise<WorkOrder[]> {
  const { data, error } = await supabase.from("work_orders").select("*").order("due_date");
  if (error) throw error;
  return (data as WorkOrderRow[]).map(mapWorkOrder);
}

export async function insertWorkOrder(w: WorkOrder): Promise<void> {
  const { error } = await supabase.from("work_orders").insert({ id: w.id, asset_id: w.assetId, title: w.title, action: w.action, status: w.status, due_date: w.dueDate, assignee: w.assignee, notes: w.notes, created_at: w.createdAt });
  if (error) throw error;
}

export async function updateWorkOrder(w: WorkOrder): Promise<void> {
  const { error } = await supabase.from("work_orders").update({ title: w.title, action: w.action, status: w.status, due_date: w.dueDate, assignee: w.assignee, notes: w.notes }).eq("id", w.id);
  if (error) throw error;
}

export async function deleteWorkOrder(id: string): Promise<void> {
  const { error } = await supabase.from("work_orders").delete().eq("id", id);
  if (error) throw error;
}
