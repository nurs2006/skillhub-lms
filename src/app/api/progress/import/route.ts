import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { completeLesson, enroll, getProgress } from "@/lib/server/progress";
import { findCourseLesson } from "@/lib/server/courses";
import type { StudentProgress } from "@/lib/types";

export const runtime = "nodejs";

/**
 * Риск R-07: однократный перенос прогресса из localStorage старой версии на сервер.
 * Операция идемпотентна: повторный импорт ничего не дублирует.
 */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as StudentProgress | null;
  if (!body || !Array.isArray(body.enrolledCourseIds) || typeof body.courses !== "object") {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  let imported = 0;
  for (const courseId of body.enrolledCourseIds.slice(0, 50)) {
    if (typeof courseId !== "string" || !(await findCourseLesson(courseId))) continue;
    await enroll(auth.user.id, courseId);
    const lessons = body.courses[courseId]?.completedLessonIds ?? [];
    for (const lessonId of lessons.slice(0, 500)) {
      if (typeof lessonId !== "string" || !(await findCourseLesson(courseId, lessonId))) continue;
      await completeLesson(auth.user.id, courseId, lessonId);
      imported += 1;
    }
  }
  return NextResponse.json({ imported, progress: await getProgress(auth.user.id) });
}
