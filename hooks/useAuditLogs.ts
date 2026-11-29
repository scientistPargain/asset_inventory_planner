"use client";

import { useQuery } from "@tanstack/react-query";
import { auditLogsClient } from "@/api/audit-logs/AuditLogsClient";

export function useAuditLogs(limit = 50, enabled = true) {
  return useQuery({
    queryKey: ["auditLogs", limit],
    queryFn: () => auditLogsClient.listAuditLogs(limit),
    enabled,
  });
}
