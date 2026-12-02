"use client";

import Link from "next/link";
import type { Course } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { useProgress } from "@/context/ProgressContext";
import { BookOpen, ArrowRight } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTranslations } from "next-intl";
import { useLocalizedCourses } from "@/lib/i18n/hooks";

interface EnrolledCoursesProps {
  courses: Course[];
}

export function EnrolledCourses({ courses }: EnrolledCoursesProps) {
  const { progress, getCourseProgress, getCompletedCount, mounted } = useProgress();
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const localizedCourses = useLocalizedCourses(courses);

  const enrolled = localizedCourses.filter((c) =>
    progress.enrolledCourseIds.includes(c.id)
  );

  if (enrolled.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title={t("noEnrolledTitle")}
        description={t("noEnrolledDesc")}
        action={
          <Link href="/courses">
            <Button>{t("browseCourses")}</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {enrolled.map((course) => {
        const courseProgress = mounted ? getCourseProgress(course.id) : 0;
        const completed = mounted ? getCompletedCount(course.id) : 0;
        // US-05: продолжить с последнего открытого урока (позиция хранится на сервере),
        // иначе — с первого незавершённого.
        const lastLesson = course.lessons.find(
          (l) => l.id === progress.courses[course.id]?.lastLessonId
        );
        const firstIncomplete = course.lessons.find(
          (l) => !progress.courses[course.id]?.completedLessonIds.includes(l.id)
        );
        const resumeLesson = lastLesson ?? firstIncomplete;
        const continueUrl = resumeLesson
          ? `/courses/${course.slug}/lessons/${resumeLesson.slug}`
          : `/courses/${course.slug}`;

        return (
          <Card key={course.id} className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div
                className={`h-16 w-16 shrink-0 rounded-xl bg-gradient-to-br ${course.coverGradient} flex items-center justify-center`}
              >
                <BookOpen className="h-8 w-8 text-white/80" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {course.title}
                </h3>
                <p className="mb-3 text-sm text-slate-500">
                  {completed} {t("of")} {course.lessons.length} {tCommon("lessons")}
                </p>
                <ProgressBar value={courseProgress} size="sm" />
              </div>
              <Link href={continueUrl} className="shrink-0">
                <Button size="sm">
                  {tCommon("continue")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
