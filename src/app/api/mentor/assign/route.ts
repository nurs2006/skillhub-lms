import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { canManageEmployee } from "@/lib/server/mentor";
import { enroll } from "@/lib/server/progress";
import { findCourseLesson } from "@/lib/server/courses";
import { audit } from "@/lib/server/audit";

export const runtime = "nodejs";

/** US-08: назначить курс сотруднику или группе. */
export async function POST(request: Request) {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as { userIds?: unknown; courseId?: unknown };
  const userIds = Array.isArray(body.userIds) ? body.userIds.map(Number).filter(Number.isInteger) : [];
  const courseId = typeof body.courseId === "string" ? body.courseId : "";
  if (!userIds.length || !courseId) {
    return NextResponse.json({ error: "userIds_and_courseId_required" }, { status: 400 });
  }
  if (!(await findCourseLesson(courseId))) {
    return NextResponse.json({ error: "course_not_found" }, { status: 404 });
  }
  for (const id of userIds) {
    if (!(await canManageEmployee(auth.user, id))) {
      return NextResponse.json({ error: "forbidden", userId: id }, { status: 403 });
    }
  }
  for (const id of userIds) await enroll(id, courseId, auth.user.id);
  await audit(auth.user, "assign_course", "enrollment", courseId, { userIds });
  return NextResponse.json({ assigned: userIds.length });
}
