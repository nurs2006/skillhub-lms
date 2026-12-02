import "server-only";
import { query } from "./db";
import type { StudentProgress } from "@/lib/types";

interface EnrollmentRow {
  course_id: string;
  started_at: Date;
  last_accessed_at: Date;
  last_lesson_id: string | null;
}

/** Прогресс пользователя в формате, который ожидает интерфейс (US-04, US-05). */
export async function getProgress(userId: number): Promise<StudentProgress> {
  const enrollments = await query<EnrollmentRow>(
    "SELECT course_id, started_at, last_accessed_at, last_lesson_id FROM enrollments WHERE user_id = $1 ORDER BY started_at",
    [userId]
  );
  const lessons = await query<{ course_id: string; lesson_id: string }>(
    "SELECT course_id, lesson_id FROM lesson_progress WHERE user_id = $1 ORDER BY completed_at",
    [userId]
  );
  const progress: StudentProgress = { enrolledCourseIds: [], courses: {} };
  for (const e of enrollments) {
    progress.enrolledCourseIds.push(e.course_id);
    progress.courses[e.course_id] = {
      courseId: e.course_id,
      completedLessonIds: [],
      startedAt: e.started_at.toISOString(),
      lastAccessedAt: e.last_accessed_at.toISOString(),
      lastLessonId: e.last_lesson_id ?? undefined,
    };
  }
  for (const l of lessons) {
    progress.courses[l.course_id]?.completedLessonIds.push(l.lesson_id);
  }
  return progress;
}

export async function enroll(userId: number, courseId: string, assignedBy: number | null = null) {
  await query(
    `INSERT INTO enrollments (user_id, course_id, assigned_by) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, course_id) DO NOTHING`,
    [userId, courseId, assignedBy]
  );
}

export async function visitLesson(userId: number, courseId: string, lessonId: string) {
  await enroll(userId, courseId);
  await query(
    "UPDATE enrollments SET last_lesson_id = $3, last_accessed_at = now() WHERE user_id = $1 AND course_id = $2",
    [userId, courseId, lessonId]
  );
}

export async function completeLesson(userId: number, courseId: string, lessonId: string) {
  await enroll(userId, courseId);
  await query(
    `INSERT INTO lesson_progress (user_id, course_id, lesson_id) VALUES ($1, $2, $3)
     ON CONFLICT DO NOTHING`,
    [userId, courseId, lessonId]
  );
  await query(
    "UPDATE enrollments SET last_lesson_id = $3, last_accessed_at = now() WHERE user_id = $1 AND course_id = $2",
    [userId, courseId, lessonId]
  );
}
