"use client";

import type { Course } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { useProgress } from "@/context/ProgressContext";
import { useTranslations } from "next-intl";
import { useLocalizedCourses } from "@/lib/i18n/hooks";

interface ProgressChartProps {
  courses: Course[];
}

export function ProgressChart({ courses }: ProgressChartProps) {
  const { progress, getCourseProgress, mounted } = useProgress();
  const t = useTranslations("dashboard");
  const localizedCourses = useLocalizedCourses(courses);

  const enrolled = localizedCourses.filter((c) =>
    progress.enrolledCourseIds.includes(c.id)
  );

  if (enrolled.length === 0) {
    return (
      <Card className="flex h-64 items-center justify-center p-6">
        <p className="text-sm text-slate-500">{t("noChartDesc")}</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="mb-6 text-lg font-semibold text-slate-900 dark:text-white">
        {t("courseProgress")}
      </h3>
      <div className="space-y-5">
        {enrolled.map((course) => {
          const value = mounted ? getCourseProgress(course.id) : 0;
          return (
            <div key={course.id}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {course.title}
                </span>
                <span className="text-brand-600 dark:text-brand-400">{value}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-400 transition-all duration-700"
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
