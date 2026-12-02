import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { audit } from "@/lib/server/audit";

export const runtime = "nodejs";

/** Наставник отвечает на вопрос своего подопечного. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { answer?: string };
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  if (!answer || answer.length > 4000) return NextResponse.json({ error: "invalid_answer" }, { status: 400 });

  const rows = await query(
    `UPDATE questions q SET answer = $2, status = 'answered', answered_by = $3, answered_at = now()
       FROM users u
      WHERE q.id = $1 AND u.id = q.user_id AND ($4::boolean OR u.mentor_id = $3)
      RETURNING q.id`,
    [Number(id), answer, auth.user.id, auth.user.role === "admin"]
  );
  if (!rows.length) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await audit(auth.user, "answer_question", "question", id);
  return NextResponse.json({ ok: true });
}
