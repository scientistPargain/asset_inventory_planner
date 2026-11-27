"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workOrdersClient } from "@/api/work-orders/WorkOrdersClient";
import type { WorkOrder } from "@/models/types";

const key = ["work-orders"] as const;

export function useWorkOrders() {
  return useQuery({ queryKey: key, queryFn: () => workOrdersClient.fetchWorkOrders() });
}

export function useAddWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (w: WorkOrder) => workOrdersClient.insertWorkOrder(w), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}

export function useUpdateWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (w: WorkOrder) => workOrdersClient.updateWorkOrder(w), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}

export function useDeleteWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => workOrdersClient.deleteWorkOrder(id), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}
