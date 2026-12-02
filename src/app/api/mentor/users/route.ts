import { NextResponse } from "next/server";
import { hashPassword, normalizeEmail, requireUser, validatePassword } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { audit } from "@/lib/server/audit";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Наставник заводит аккаунт новичка (сквозной сценарий MVP). Сотрудник закрепляется за наставником. */
export async function POST(request: Request) {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    email?: string;
    password?: string;
    locale?: string;
  };
  const name = body.name?.trim() ?? "";
  const email = normalizeEmail(body.email ?? "");
  const password = body.password ?? "";
  const locale = body.locale === "ru" ? "ru" : "kz";

  if (!name || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "invalid_name_or_email" }, { status: 400 });
  }
  const pwError = validatePassword(password);
  if (pwError) return NextResponse.json({ error: pwError }, { status: 400 });

  const existing = await query("SELECT 1 FROM users WHERE email = $1", [email]);
  if (existing.length) return NextResponse.json({ error: "email_taken" }, { status: 409 });

  const mentorId = auth.user.role === "mentor" ? auth.user.id : null;
  const rows = await query<{ id: number }>(
    "INSERT INTO users (email, name, password_hash, role, mentor_id, locale) VALUES ($1, $2, $3, 'employee', $4, $5) RETURNING id",
    [email, name, await hashPassword(password), mentorId, locale]
  );
  await audit(auth.user, "create_user", "user", rows[0].id, { email, role: "employee" });
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
