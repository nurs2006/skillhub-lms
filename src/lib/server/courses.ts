import "server-only";
import { readCourses } from "@/lib/db/store";

/** Проверяет, что курс и урок существуют — чтобы в БД не попадали произвольные идентификаторы. */
export async function findCourseLesson(courseId: string, lessonId?: string) {
  const courses = await readCourses();
  const course = courses.find((c) => c.id === courseId);
  if (!course) return null;
  if (lessonId && !course.lessons.some((l) => l.id === lessonId)) return null;
  return course;
}
