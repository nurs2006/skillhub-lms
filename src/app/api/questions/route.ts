import { NextResponse } from "next/server";
import { requireUser, touchActivity } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { classifyQuestion } from "@/lib/server/ai";
import { findCourseLesson } from "@/lib/server/courses";
import { questionsOfUser, withSuggestions } from "@/lib/server/questions";
import { TOPIC_LESSON } from "@/lib/question-router";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ questions: await questionsOfUser(auth.user.id) });
}

/** Сотрудник задаёт вопрос: ИИ предлагает урок или сразу передаёт наставнику. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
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

  const { topic, source } = await classifyQuestion(text);
  const hasLesson = topic !== "mentor" && Boolean(TOPIC_LESSON[courseId]?.[topic]);
  const status = hasLesson ? "suggested" : "open";
  const rows = await query(
    `INSERT INTO questions (user_id, course_id, lesson_id, text, label, source, status, is_anonymous)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, user_id AS "userId", course_id AS "courseId", lesson_id AS "lessonId", text, label, source, status,
               answer, is_anonymous AS "isAnonymous", created_at AS "createdAt", answered_at AS "answeredAt"`,
    [auth.user.id, courseId, lessonId ?? null, text, topic, source, status, body.anonymous === true]
  );
  await touchActivity(auth.user.id);
  const [question] = await withSuggestions(rows as never);
  return NextResponse.json({ question }, { status: 201 });
}
