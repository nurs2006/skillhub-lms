import type { Metadata } from "next";
import { CoursesPageClient } from "@/components/courses/CoursesPageClient";
import { getCourses, getCategories } from "@/lib/api/courses";

export const metadata: Metadata = {
  title: "Courses",
  description: "Browse all available courses on SkillHub",
};

interface CoursesPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { category } = await searchParams;
  const [courses, categories] = await Promise.all([getCourses(), getCategories()]);

  const initialCategory = category === "business" ? "business" : undefined;

  return (
    <CoursesPageClient
      courses={courses}
      categories={categories}
      initialCategory={initialCategory}
    />
  );
}
