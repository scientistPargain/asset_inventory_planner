import { supabase } from "@/supabase/client";
import type { WorkOrder } from "@/models/types";
import type { IWorkOrdersClient } from "./IWorkOrdersClient";
import { logAudit } from "@/api/audit/AuditClient";

type WorkOrderRow = { id: string; asset_id: string; title: string; action: WorkOrder["action"]; status: WorkOrder["status"]; due_date: string; assignee: string; notes: string; created_at: string };
function mapWorkOrder(r: WorkOrderRow): WorkOrder { return { id: r.id, assetId: r.asset_id, title: r.title, action: r.action, status: r.status, dueDate: r.due_date, assignee: r.assignee, notes: r.notes, createdAt: r.created_at }; }

export class WorkOrdersClient implements IWorkOrdersClient {
  async fetchWorkOrders(): Promise<WorkOrder[]> {
    const { data, error } = await supabase.from("work_orders").select("*").order("due_date");
    if (error) throw error;
    return (data as WorkOrderRow[]).map(mapWorkOrder);
  }

  async insertWorkOrder(w: WorkOrder): Promise<void> {
    const { error } = await supabase.from("work_orders").insert({ id: w.id, asset_id: w.assetId, title: w.title, action: w.action, status: w.status, due_date: w.dueDate, assignee: w.assignee, notes: w.notes, created_at: w.createdAt });
    if (error) throw error;
    await logAudit("create", "work_order", w.id, { assetId: w.assetId });
  }

  async updateWorkOrder(w: WorkOrder): Promise<void> {
    const { error } = await supabase.from("work_orders").update({ title: w.title, action: w.action, status: w.status, due_date: w.dueDate, assignee: w.assignee, notes: w.notes }).eq("id", w.id);
    if (error) throw error;
    await logAudit("update", "work_order", w.id, { status: w.status });
  }

  async deleteWorkOrder(id: string): Promise<void> {
    const { error } = await supabase.from("work_orders").delete().eq("id", id);
    if (error) throw error;
    await logAudit("delete", "work_order", id);
  }
}

export const workOrdersClient = new WorkOrdersClient();
