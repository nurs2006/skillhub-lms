import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const runtime = "nodejs";

/** US-20: новичок видит, кто его наставник. E-mail не раскрывается — общение через вопросы в системе. */
export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  if (!auth.user.mentorId) return NextResponse.json({ mentor: null });
  const rows = await query<{ name: string }>("SELECT name FROM users WHERE id = $1", [auth.user.mentorId]);
  return NextResponse.json({ mentor: rows[0] ?? null });
}
