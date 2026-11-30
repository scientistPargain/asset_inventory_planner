import type { WorkOrder, WorkOrderHistoryEntry } from "@/models/types";

export interface IWorkOrdersClient {
  fetchWorkOrders: () => Promise<WorkOrder[]>;
  fetchWorkOrderHistory: (workOrderId: string) => Promise<WorkOrderHistoryEntry[]>;
  insertWorkOrder: (w: WorkOrder) => Promise<void>;
  updateWorkOrder: (w: WorkOrder, previous?: WorkOrder) => Promise<void>;
  deleteWorkOrder: (id: string) => Promise<void>;
}
