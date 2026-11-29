import { supabase } from "@/supabase/client";
import type { WorkOrder, WorkOrderHistoryEntry } from "@/models/types";
import type { IWorkOrdersClient } from "./IWorkOrdersClient";
import { logAudit } from "@/api/audit/AuditClient";

type WorkOrderRow = { id: string; asset_id: string; title: string; action: WorkOrder["action"]; status: WorkOrder["status"]; due_date: string; assignee: string; notes: string; created_at: string };
type HistoryRow = { id: string; work_order_id: string; user_id: string | null; action: string; changes: Record<string, unknown> | null; created_at: string };

function mapWorkOrder(r: WorkOrderRow): WorkOrder {
  return { id: r.id, assetId: r.asset_id, title: r.title, action: r.action, status: r.status, dueDate: r.due_date, assignee: r.assignee, notes: r.notes, createdAt: r.created_at };
}
function mapHistory(r: HistoryRow): WorkOrderHistoryEntry {
  return { id: r.id, workOrderId: r.work_order_id, userId: r.user_id, action: r.action, changes: r.changes ?? {}, createdAt: r.created_at };
}

async function recordHistory(workOrderId: string, action: string, changes: Record<string, unknown>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("work_order_history").insert({ work_order_id: workOrderId, user_id: user.id, action, changes });
}

function diffWorkOrder(prev: WorkOrder, next: WorkOrder) {
  const fields: (keyof WorkOrder)[] = ["title", "action", "status", "dueDate", "assignee", "notes", "assetId"];
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const f of fields) if (prev[f] !== next[f]) changes[f] = { from: prev[f], to: next[f] };
  return changes;
}

export class WorkOrdersClient implements IWorkOrdersClient {
  async fetchWorkOrders(): Promise<WorkOrder[]> {
    const { data, error } = await supabase.from("work_orders").select("*").order("due_date");
    if (error) throw error;
    return (data as WorkOrderRow[]).map(mapWorkOrder);
  }

  async fetchWorkOrderHistory(workOrderId: string): Promise<WorkOrderHistoryEntry[]> {
    const { data, error } = await supabase.from("work_order_history").select("*").eq("work_order_id", workOrderId).order("created_at", { ascending: false });
    if (error) throw error;
    return (data as HistoryRow[]).map(mapHistory);
  }

  async insertWorkOrder(w: WorkOrder): Promise<void> {
    const { error } = await supabase.from("work_orders").insert({ id: w.id, asset_id: w.assetId, title: w.title, action: w.action, status: w.status, due_date: w.dueDate, assignee: w.assignee, notes: w.notes, created_at: w.createdAt });
    if (error) throw error;
    await recordHistory(w.id, "created", { title: w.title, status: w.status, assignee: w.assignee });
    await logAudit("create", "work_order", w.id, { assetId: w.assetId });
  }

  async updateWorkOrder(w: WorkOrder, previous?: WorkOrder): Promise<void> {
    const prev = previous ?? (await this.fetchWorkOrders()).find((x) => x.id === w.id);
    const { error } = await supabase.from("work_orders").update({ title: w.title, action: w.action, status: w.status, due_date: w.dueDate, assignee: w.assignee, notes: w.notes, asset_id: w.assetId }).eq("id", w.id);
    if (error) throw error;
    const changes = prev ? diffWorkOrder(prev, w) : {};
    await recordHistory(w.id, "updated", changes);
    await logAudit("update", "work_order", w.id, { status: w.status, changes });
  }

  async deleteWorkOrder(id: string): Promise<void> {
    const { error } = await supabase.from("work_orders").delete().eq("id", id);
    if (error) throw error;
    await recordHistory(id, "deleted", { id });
    await logAudit("delete", "work_order", id);
  }
}

export const workOrdersClient = new WorkOrdersClient();
