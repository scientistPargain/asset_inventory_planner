import { supabase } from "@/supabase/client";

export async function logAudit(action: string, entityType: string, entityId: string, details: Record<string, unknown> = {}) {
  try {
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (!userId) return;
    await supabase.from("audit_logs").insert({ user_id: userId, action, entity_type: entityType, entity_id: entityId, details });
  } catch { /* audit should not block user action */ }
}
