import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ user: auth.user });
}

/** US-06: язык интерфейса хранится в профиле. */
export async function PATCH(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  const body = (await request.json().catch(() => ({}))) as { locale?: string };
  if (body.locale !== "kz" && body.locale !== "ru") {
    return NextResponse.json({ error: "invalid_locale" }, { status: 400 });
  }
  await query("UPDATE users SET locale = $2 WHERE id = $1", [auth.user.id, body.locale]);
  return NextResponse.json({ user: { ...auth.user, locale: body.locale } });
}
