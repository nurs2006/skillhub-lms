import { NextResponse } from "next/server";
import { requireUser, touchActivity } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { classifyQuestion } from "@/lib/server/ai";
import { answerQuestion } from "@/lib/server/assistant";
import { isOrgQuestion } from "@/lib/assistant";
import { findCourseLesson } from "@/lib/server/courses";
import { questionsOfUser, withSuggestions } from "@/lib/server/questions";
import { TOPIC_LESSON } from "@/lib/question-router";
import { limited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ questions: await questionsOfUser(auth.user.id) });
}

/**
 * Сотрудник задаёт вопрос. ИИ-помощник отвечает по материалам курса и FAQ со ссылками на источники;
 * если ответа в материалах нет — подсказывает урок по теме или сразу передаёт вопрос наставнику.
 */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  const tooMany = limited("question", auth.user.id);
  if (tooMany) return tooMany;
  const body = (await request.json().catch(() => ({}))) as { courseId?: string; lessonId?: string; text?: string; anonymous?: boolean };
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (text.length < 3 || text.length > 1000) {
    return NextResponse.json({ error: "invalid_text" }, { status: 400 });
  }
  const courseId = typeof body.courseId === "string" ? body.courseId : "";
  const lessonId = typeof body.lessonId === "string" ? body.lessonId : undefined;
  if (!(await findCourseLesson(courseId, lessonId))) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const [{ topic, source }, ai] = await Promise.all([classifyQuestion(text), answerQuestion(text)]);
  const hasLesson = topic !== "mentor" && Boolean(TOPIC_LESSON[courseId]?.[topic]);
  // Организационный вопрос (тема mentor) всегда идёт наставнику, даже если поиск что-то нашёл.
  const status = topic !== "mentor" && !isOrgQuestion(text) && (ai.answer || hasLesson) ? "suggested" : "open";
  const rows = await query(
    `INSERT INTO questions (user_id, course_id, lesson_id, text, label, source, status, is_anonymous, ai_answer, ai_sources)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id, user_id AS "userId", course_id AS "courseId", lesson_id AS "lessonId", text, label, source, status,
               answer, ai_answer AS "aiAnswer", ai_sources AS "aiSources", is_anonymous AS "isAnonymous",
               created_at AS "createdAt", answered_at AS "answeredAt"`,
    [auth.user.id, courseId, lessonId ?? null, text, topic, source, status, body.anonymous === true,
     topic !== "mentor" ? ai.answer : null, ai.sources.length ? JSON.stringify(ai.sources) : null]
  );
  await touchActivity(auth.user.id);
  const [question] = await withSuggestions(rows as never);
  return NextResponse.json({ question }, { status: 201 });
}
