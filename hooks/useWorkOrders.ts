"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workOrdersClient } from "@/api/work-orders/WorkOrdersClient";
import type { WorkOrder } from "@/models/types";

const key = ["work-orders"] as const;
const historyKey = (id: string) => ["work-orders", "history", id] as const;

export function useWorkOrders(enabled = true) {
  return useQuery({ queryKey: key, queryFn: () => workOrdersClient.fetchWorkOrders(), enabled });
}

export function useWorkOrderHistory(workOrderId: string | null) {
  return useQuery({
    queryKey: historyKey(workOrderId ?? ""),
    queryFn: () => workOrdersClient.fetchWorkOrderHistory(workOrderId!),
    enabled: Boolean(workOrderId),
  });
}

export function useAddWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (w: WorkOrder) => workOrdersClient.insertWorkOrder(w), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}

export function useUpdateWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ workOrder, previous }: { workOrder: WorkOrder; previous?: WorkOrder }) => workOrdersClient.updateWorkOrder(workOrder, previous),
    onSuccess: (_d, v) => { qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: historyKey(v.workOrder.id) }); },
  });
}

export function useDeleteWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => workOrdersClient.deleteWorkOrder(id), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}
