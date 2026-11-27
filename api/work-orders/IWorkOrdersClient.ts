import type { WorkOrder } from "@/models/types";

export interface IWorkOrdersClient {
  fetchWorkOrders: () => Promise<WorkOrder[]>;
  insertWorkOrder: (w: WorkOrder) => Promise<void>;
  updateWorkOrder: (w: WorkOrder) => Promise<void>;
  deleteWorkOrder: (id: string) => Promise<void>;
}
