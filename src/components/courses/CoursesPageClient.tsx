"use client";

import type { Course, Category } from "@/lib/types";
import { CourseCatalog } from "@/components/courses/CourseCatalog";
import { FadeIn } from "@/components/ui/Motion";
import { useTranslations } from "next-intl";

interface CoursesPageClientProps {
  courses: Course[];
  categories: Category[];
  initialCategory?: string;
}

export function CoursesPageClient({
  courses,
  categories,
  initialCategory,
}: CoursesPageClientProps) {
  const t = useTranslations("courses");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="mb-10">
          <h1 className="mb-3 text-3xl font-bold text-slate-900 dark:text-white">
            {t("catalogTitle")}
          </h1>
          <p className="max-w-2xl text-slate-600 dark:text-slate-400">
            {t("catalogSubtitle")}
          </p>
        </div>
      </FadeIn>
      <CourseCatalog
        courses={courses}
        categories={categories}
        initialCategory={initialCategory}
      />
    </div>
  );
}
