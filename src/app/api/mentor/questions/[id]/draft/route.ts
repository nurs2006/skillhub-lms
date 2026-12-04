import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { answerQuestion } from "@/lib/server/assistant";
import { limited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

/**
 * Черновик ответа наставнику: ИИ готовит ответ по материалам курса и FAQ со ссылками на источники.
 * Наставник правит и отправляет сам — ответ от имени наставника без его проверки не уходит.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  const tooMany = limited("draft", auth.user.id);
  if (tooMany) return tooMany;
  const { id } = await params;
  const rows = await query<{ text: string }>(
    `SELECT q.text FROM questions q JOIN users u ON u.id = q.user_id
      WHERE q.id = $1 AND ($3::boolean OR u.mentor_id = $2)`,
    [Number(id), auth.user.id, auth.user.role === "admin"]
  );
  if (!rows.length) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const ai = await answerQuestion(rows[0].text, "mentor");
  return NextResponse.json({ draft: ai.answer, sources: ai.sources, source: ai.source });
}
