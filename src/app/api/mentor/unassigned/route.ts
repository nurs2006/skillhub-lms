import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const runtime = "nodejs";

/** US-20: новички без наставника — кандидаты «взять под крыло». */
export async function GET() {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  const users = await query(
    `SELECT id, name, created_at AS "createdAt", last_active_at AS "lastActiveAt"
       FROM users WHERE role = 'employee' AND mentor_id IS NULL ORDER BY created_at DESC LIMIT 100`
  );
  return NextResponse.json({ users });
}
