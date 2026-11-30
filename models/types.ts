export type AssetType =
  | "Transformer"
  | "Circuit Breaker"
  | "Disconnect Switch"
  | "Protective Relay"
  | "Capacitor Bank";

export type Condition = "Good" | "Fair" | "Poor" | "Critical";

export type MaintenanceType = "Inspection" | "Preventive" | "Corrective";

export type PlanAction = "Replace" | "Maintain" | "Monitor";

export interface MaintenanceRecord {
  id: string;
  date: string; // ISO date
  type: MaintenanceType;
  summary: string;
  findings: string;
  costUsd: number;
  downtimeHours: number;
  technician: string;
}

export type DamageMarkerStatus = "Open" | "Resolved";

export interface DamageMarker {
  id: string;
  position: [number, number, number];
  note: string;
  severity: "Low" | "Medium" | "High";
  status: DamageMarkerStatus;
  createdAt: string;
  resolvedAt?: string;
  photoUrl?: string;
  photoUrls?: string[];
}

export type WorkOrderStatus = "Open" | "Scheduled" | "In Progress" | "Completed" | "Cancelled";
export type WorkOrderAction = "Replace" | "Maintain" | "Monitor" | "Inspect";

export interface WorkOrder {
  id: string;
  assetId: string;
  title: string;
  action: WorkOrderAction;
  status: WorkOrderStatus;
  dueDate: string;
  assignee: string;
  notes: string;
  createdAt: string;
}

export interface WorkOrderHistoryEntry {
  id: string;
  workOrderId: string;
  userId: string | null;
  action: string;
  changes: Record<string, unknown>;
  createdAt: string;
}

export interface Asset {
  id: string;
  name: string;
  assetType: AssetType;
  substation: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  installDate: string; // ISO date
  expectedLifeYears: number;
  condition: Condition;
  conditionScore: number; // 0-100, higher is better
  criticality: 1 | 2 | 3 | 4 | 5; // 5 most critical
  replacementCostUsd: number;
  leadTimeMonths: number;
  lastInspectionDate: string;
  maintenanceHistory: MaintenanceRecord[];
  notes: string;
  damageMarkers: DamageMarker[];
}

export interface PlanItem {
  asset: Asset;
  ageYears: number;
  lifeConsumedPercent: number;
  monthsSinceMaintenance: number;
  priorityScore: number; // 0-100, higher = more urgent
  action: PlanAction;
  suggestedByDate: string; // ISO date
  orderByDate: string | null; // ISO date, when lead time requires ordering
  reasons: string[];
}

export interface ScoringWeights {
  condition: number;
  age: number;
  maintenance: number;
  criticality: number;
  leadTime: number;
}

export type AccessRole = "admin" | "member";

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  organization: string;
  role: string;
  avatarUrl: string;
  accessRole: AccessRole;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown>;
  createdAt: string;
}
