import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCourseBySlug } from "@/lib/api/courses";
import { CourseDetailClient } from "@/components/courses/CourseDetailClient";

interface CoursePageProps {
  params: Promise<{ courseId: string }>;
}

export async function generateMetadata({
  params,
}: CoursePageProps): Promise<Metadata> {
  const { courseId } = await params;
  const course = await getCourseBySlug(courseId);
  if (!course) return { title: "Course Not Found" };
  return {
    title: course.title,
    description: course.shortDescription,
  };
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { courseId } = await params;
  const course = await getCourseBySlug(courseId);

  if (!course) {
    notFound();
  }

  return <CourseDetailClient course={course} />;
}
