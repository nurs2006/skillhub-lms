import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const runtime = "nodejs";

/** US-15: журнал действий (последние 200 записей). */
export async function GET() {
  const auth = await requireUser(["admin"]);
  if (!auth.ok) return auth.response;
  const entries = await query(
    `SELECT id, actor_email AS "actorEmail", action, entity, entity_id AS "entityId", details, created_at AS "createdAt"
       FROM audit_log ORDER BY created_at DESC LIMIT 200`
  );
  return NextResponse.json({ entries });
}
