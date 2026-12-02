import "server-only";
import { query } from "./db";
import { readCourses } from "@/lib/db/store";
import { isStuck, percent, type MenteeRow } from "@/lib/mentor-utils";
import type { PublicUser } from "@/lib/roles";

interface UserRow {
  id: number;
  name: string;
  email: string;
  mentor_id: number | null;
  last_active_at: Date | null;
}

/** Наставник видит своих подопечных, администратор — всех сотрудников (US-07). */
export async function getMentees(viewer: PublicUser): Promise<MenteeRow[]> {
  const users =
    viewer.role === "admin"
      ? await query<UserRow>(
          "SELECT id, name, email, mentor_id, last_active_at FROM users WHERE role = 'employee' ORDER BY name"
        )
      : await query<UserRow>(
          "SELECT id, name, email, mentor_id, last_active_at FROM users WHERE role = 'employee' AND mentor_id = $1 ORDER BY name",
          [viewer.id]
        );
  if (users.length === 0) return [];

  const ids = users.map((u) => u.id);
  const enrollments = await query<{ user_id: number; course_id: string; last_accessed_at: Date }>(
    "SELECT user_id, course_id, last_accessed_at FROM enrollments WHERE user_id = ANY($1::int[])",
    [ids]
  );
  const done = await query<{ user_id: number; course_id: string; lesson_id: string }>(
    "SELECT user_id, course_id, lesson_id FROM lesson_progress WHERE user_id = ANY($1::int[])",
    [ids]
  );
  const courses = await readCourses();
  const courseMap = new Map(courses.map((c) => [c.id, c]));

  return users.map((u) => {
    const rows = enrollments
      .filter((e) => e.user_id === u.id)
      .map((e) => {
        const course = courseMap.get(e.course_id);
        const completedIds = new Set(
          done.filter((d) => d.user_id === u.id && d.course_id === e.course_id).map((d) => d.lesson_id)
        );
        const lessons = course?.lessons ?? [];
        const completed = lessons.filter((l) => completedIds.has(l.id)).length;
        return {
          courseId: e.course_id,
          courseTitle: course?.title ?? e.course_id,
          totalLessons: lessons.length,
          completedLessons: completed,
          percent: percent(completed, lessons.length),
          incompleteLessonTitles: lessons.filter((l) => !completedIds.has(l.id)).map((l) => l.title),
          lastAccessedAt: e.last_accessed_at.toISOString(),
        };
      });
    const total = rows.reduce((s, r) => s + r.totalLessons, 0);
    const completed = rows.reduce((s, r) => s + r.completedLessons, 0);
    const lastActiveAt = u.last_active_at ? u.last_active_at.toISOString() : null;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      mentorId: u.mentor_id,
      lastActiveAt,
      stuck: isStuck(lastActiveAt, rows),
      courses: rows,
      overallPercent: percent(completed, total),
    };
  });
}

/** Может ли наставник управлять этим сотрудником. */
export async function canManageEmployee(viewer: PublicUser, employeeId: number): Promise<boolean> {
  const rows = await query<{ mentor_id: number | null; role: string }>(
    "SELECT mentor_id, role FROM users WHERE id = $1",
    [employeeId]
  );
  const row = rows[0];
  if (!row || row.role !== "employee") return false;
  return viewer.role === "admin" || row.mentor_id === viewer.id;
}
