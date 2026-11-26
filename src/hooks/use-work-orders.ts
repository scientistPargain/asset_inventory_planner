"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteWorkOrder, fetchWorkOrders, insertWorkOrder, updateWorkOrder } from "@/lib/api";
import type { WorkOrder } from "@/lib/types";

const key = ["work-orders"] as const;

export function useWorkOrders() {
  return useQuery({ queryKey: key, queryFn: fetchWorkOrders });
}

export function useAddWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (w: WorkOrder) => insertWorkOrder(w), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}

export function useUpdateWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (w: WorkOrder) => updateWorkOrder(w), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}

export function useDeleteWorkOrder() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => deleteWorkOrder(id), onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}
