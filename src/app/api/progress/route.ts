import { NextResponse } from "next/server";
import { requireUser, touchActivity } from "@/lib/server/auth";
import { completeLesson, enroll, getProgress, visitLesson } from "@/lib/server/progress";
import { findCourseLesson } from "@/lib/server/courses";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;
  return NextResponse.json(await getProgress(auth.user.id));
}

/** US-04 / US-05: действия enroll | visit | complete сохраняются в PostgreSQL. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    courseId?: string;
    lessonId?: string;
  };
  const { action, courseId, lessonId } = body;
  if (!courseId || typeof courseId !== "string") {
    return NextResponse.json({ error: "courseId_required" }, { status: 400 });
  }
  const needsLesson = action === "visit" || action === "complete";
  if (needsLesson && (!lessonId || typeof lessonId !== "string")) {
    return NextResponse.json({ error: "lessonId_required" }, { status: 400 });
  }
  if (!(await findCourseLesson(courseId, needsLesson ? lessonId : undefined))) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const userId = auth.user.id;
  if (action === "enroll") await enroll(userId, courseId);
  else if (action === "visit") await visitLesson(userId, courseId, lessonId!);
  else if (action === "complete") await completeLesson(userId, courseId, lessonId!);
  else return NextResponse.json({ error: "invalid_action" }, { status: 400 });

  await touchActivity(userId);
  return NextResponse.json(await getProgress(userId));
}
