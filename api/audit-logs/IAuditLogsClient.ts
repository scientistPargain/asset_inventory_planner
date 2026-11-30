import type { AuditLog } from "@/models/types";

export interface IAuditLogsClient {
  listAuditLogs(limit?: number): Promise<AuditLog[]>;
}
