import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCourseBySlug,
  getLessonBySlug,
  getAdjacentLessons,
} from "@/lib/api/courses";
import { LessonViewer } from "@/components/lessons/LessonViewer";

interface LessonPageProps {
  params: Promise<{ courseId: string; lessonId: string }>;
}

export async function generateMetadata({
  params,
}: LessonPageProps): Promise<Metadata> {
  const { courseId, lessonId } = await params;
  const course = await getCourseBySlug(courseId);
  if (!course) return { title: "Lesson Not Found" };
  const lesson = getLessonBySlug(course, lessonId);
  if (!lesson) return { title: "Lesson Not Found" };
  return {
    title: `${lesson.title} — ${course.title}`,
    description: lesson.description,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { courseId, lessonId } = await params;
  const course = await getCourseBySlug(courseId);

  if (!course) {
    notFound();
  }

  const lesson = getLessonBySlug(course, lessonId);
  if (!lesson) {
    notFound();
  }

  const { previous, next } = getAdjacentLessons(course, lesson.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <LessonViewer
        course={course}
        lesson={lesson}
        previous={previous}
        next={next}
      />
    </div>
  );
}
