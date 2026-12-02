import "server-only";
import { query } from "./db";
import type { PublicUser } from "@/lib/roles";

/** US-15: журнал действий администратора/наставника. Ошибка записи не ломает основную операцию. */
export async function audit(
  actor: PublicUser | null,
  action: string,
  entity: string,
  entityId?: string | number | null,
  details?: Record<string, unknown>
) {
  try {
    await query(
      "INSERT INTO audit_log (actor_id, actor_email, action, entity, entity_id, details) VALUES ($1, $2, $3, $4, $5, $6)",
      [actor?.id ?? null, actor?.email ?? null, action, entity, entityId != null ? String(entityId) : null, details ?? null]
    );
  } catch (error) {
    console.error("audit log write failed:", error);
  }
}
