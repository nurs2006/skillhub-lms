"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import type { Course, Category, SortOption } from "@/lib/types";
import { SearchInput } from "@/components/ui/SearchInput";
import { CourseCard } from "./CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookOpen } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/ui/Motion";
import { useLocalizedCourses } from "@/lib/i18n/hooks";

interface CourseCatalogProps {
  courses: Course[];
  categories: Category[];
  initialCategory?: string;
}

export function CourseCatalog({
  courses,
  categories,
  initialCategory,
}: CourseCatalogProps) {
  const t = useTranslations("courses");
  const tCommon = useTranslations("common");
  const tCategories = useTranslations("categories");
  const localizedCourses = useLocalizedCourses(courses);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory ?? "all");
  const [sortBy, setSortBy] = useState<SortOption>("popular");

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: "popular", label: t("sortPopular") },
    { value: "rating", label: t("sortRating") },
    { value: "title", label: t("sortTitle") },
    { value: "newest", label: t("sortNewest") },
  ];

  const filtered = useMemo(() => {
    let results = [...localizedCourses];

    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    if (category !== "all") {
      results = results.filter((c) => c.categoryId === category);
    }

    switch (sortBy) {
      case "popular":
        results.sort((a, b) => b.enrolledCount - a.enrolledCount);
        break;
      case "rating":
        results.sort((a, b) => b.rating - a.rating);
        break;
      case "title":
        results.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return results;
  }, [localizedCourses, search, category, sortBy]);

  return (
    <div>
      <FadeIn>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t("searchPlaceholder")}
            className="sm:max-w-md"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setCategory("all")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              category === "all"
                ? "bg-brand-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
            }`}
          >
            {tCommon("all")}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                category === cat.id
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
              }`}
            >
              {tCategories(`${cat.id}.name`)}
              {cat.courseCount === 0 && ` (${tCommon("comingSoon")})`}
            </button>
          ))}
        </div>
      </FadeIn>

      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} showProgress />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title={t("noCoursesTitle")}
          description={
            category !== "all" && courses.length === 0
              ? t("noCoursesCategory")
              : t("noCoursesDesc")
          }
          action={
            <Link href="/courses">
              <Button variant="outline">{t("viewAll")}</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
