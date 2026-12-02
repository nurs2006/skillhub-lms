import { NextResponse } from "next/server";
import { hashPassword, normalizeEmail, requireUser, validatePassword } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { audit } from "@/lib/server/audit";
import { ROLES, type Role } from "@/lib/roles";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const auth = await requireUser(["admin"]);
  if (!auth.ok) return auth.response;
  const users = await query(
    `SELECT u.id, u.email, u.name, u.role, u.locale, u.mentor_id AS "mentorId",
            m.name AS "mentorName", u.created_at AS "createdAt", u.last_active_at AS "lastActiveAt"
       FROM users u LEFT JOIN users m ON m.id = u.mentor_id
      ORDER BY u.role, u.name`
  );
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const auth = await requireUser(["admin"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
    mentorId?: number | null;
  };
  const name = body.name?.trim() ?? "";
  const email = normalizeEmail(body.email ?? "");
  const role = (ROLES as readonly string[]).includes(body.role ?? "") ? (body.role as Role) : null;
  if (!name || !EMAIL_RE.test(email) || !role) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }
  const pwError = validatePassword(body.password ?? "");
  if (pwError) return NextResponse.json({ error: pwError }, { status: 400 });
  if (await query("SELECT 1 FROM users WHERE email = $1", [email]).then((r) => r.length)) {
    return NextResponse.json({ error: "email_taken" }, { status: 409 });
  }

  let mentorId: number | null = null;
  if (role === "employee" && body.mentorId) {
    const mentor = await query("SELECT 1 FROM users WHERE id = $1 AND role = 'mentor'", [body.mentorId]);
    if (!mentor.length) return NextResponse.json({ error: "mentor_not_found" }, { status: 400 });
    mentorId = Number(body.mentorId);
  }

  const rows = await query<{ id: number }>(
    "INSERT INTO users (email, name, password_hash, role, mentor_id) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [email, name, await hashPassword(body.password!), role, mentorId]
  );
  await audit(auth.user, "create_user", "user", rows[0].id, { email, role, mentorId });
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
