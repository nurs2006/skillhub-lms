import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { audit } from "@/lib/server/audit";
import { searchFaq } from "@/lib/server/faq";

export const runtime = "nodejs";

/** US-19: поиск в FAQ (любой вошедший пользователь). */
export async function GET(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 200);
  const started = Date.now();
  const items = await searchFaq(q, auth.user.locale);
  return NextResponse.json({ items, ms: Date.now() - started });
}

/** Наставник или администратор добавляет статью FAQ. */
export async function POST(request: Request) {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  const body = (await request.json().catch(() => ({}))) as { question?: string; answer?: string; lang?: string };
  const question = body.question?.trim() ?? "";
  const answer = body.answer?.trim() ?? "";
  if (question.length < 3 || answer.length < 3 || question.length > 500 || answer.length > 5000) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }
  const lang = body.lang === "kz" ? "kz" : "ru";
  const rows = await query<{ id: number }>(
    "INSERT INTO faq (question, answer, lang, created_by) VALUES ($1, $2, $3, $4) RETURNING id",
    [question, answer, lang, auth.user.id]
  );
  await audit(auth.user, "create_faq", "faq", rows[0].id);
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
