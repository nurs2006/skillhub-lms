import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { audit } from "@/lib/server/audit";

export const runtime = "nodejs";

/**
 * US-20: наставник берёт новичка под крыло.
 * Атомарно: закрепление проходит, только если у новичка ещё нет наставника — двое не могут взять одного.
 */
export async function POST(request: Request) {
  const auth = await requireUser(["mentor"]);
  if (!auth.ok) return auth.response;
  const body = (await request.json().catch(() => ({}))) as { userId?: unknown };
  const userId = Number(body.userId);
  if (!Number.isInteger(userId)) return NextResponse.json({ error: "userId_required" }, { status: 400 });

  const rows = await query(
    "UPDATE users SET mentor_id = $1 WHERE id = $2 AND role = 'employee' AND mentor_id IS NULL RETURNING id",
    [auth.user.id, userId]
  );
  if (!rows.length) return NextResponse.json({ error: "already_has_mentor_or_not_found" }, { status: 409 });
  await audit(auth.user, "take_under_wing", "user", userId);
  return NextResponse.json({ ok: true });
}
