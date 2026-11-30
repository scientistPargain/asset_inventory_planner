import { supabase } from "@/supabase/client";
import type { AuditLog } from "@/models/types";
import type { IAuditLogsClient } from "./IAuditLogsClient";

type AuditLogRow = {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  details: Record<string, unknown> | null;
  created_at: string;
};

function mapAuditLog(row: AuditLogRow): AuditLog {
  return {
    id: row.id,
    userId: row.user_id,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    details: row.details ?? {},
    createdAt: row.created_at,
  };
}

export class AuditLogsClient implements IAuditLogsClient {
  async listAuditLogs(limit = 50): Promise<AuditLog[]> {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data as AuditLogRow[]).map(mapAuditLog);
  }
}

export const auditLogsClient = new AuditLogsClient();
