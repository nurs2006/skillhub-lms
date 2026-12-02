import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const runtime = "nodejs";

/** «Подсказка не помогла» — вопрос уходит наставнику. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const rows = await query(
    "UPDATE questions SET status = 'open' WHERE id = $1 AND user_id = $2 AND status = 'suggested' RETURNING id",
    [Number(id), auth.user.id]
  );
  if (!rows.length) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
