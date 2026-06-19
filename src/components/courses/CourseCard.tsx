"use client";

import Link from "next/link";
import { Star, Clock, Users, BookOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Course } from "@/lib/types";
import { useLocaleContext } from "@/context/LocaleProvider";
import { useLocalizedCourse } from "@/lib/i18n/hooks";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useProgress } from "@/context/ProgressContext";
import { formatNumber } from "@/lib/utils/format-number";

interface CourseCardProps {
  course: Course;
  showProgress?: boolean;
}

export function CourseCard({ course: courseProp, showProgress = false }: CourseCardProps) {
  const course = useLocalizedCourse(courseProp);
  const tCommon = useTranslations("common");
  const { locale } = useLocaleContext();
  const { getCourseProgress, mounted } = useProgress();
  const progress = mounted ? getCourseProgress(course.id) : 0;

  return (
    <Link href={`/courses/${course.slug}`}>
      <Card hover className="h-full overflow-hidden">
        <div
          className={`relative h-40 bg-gradient-to-br ${course.coverGradient} flex items-center justify-center`}
        >
          <BookOpen className="h-14 w-14 text-white/80" />
          {course.featured && (
            <div className="absolute left-3 top-3">
              <Badge className="bg-white/90 text-brand-700 dark:bg-slate-900/90">
                {tCommon("featured")}
              </Badge>
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline">{course.category}</Badge>
            <Badge>{tCommon(course.level)}</Badge>
          </div>
          <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
            {course.title}
          </h3>
          <p className="mb-4 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
            {course.shortDescription}
          </p>

          {showProgress && progress > 0 && (
            <div className="mb-4">
              <ProgressBar value={progress} size="sm" showLabel />
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {course.rating}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {course.lessons.length} {tCommon("lessons")}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {formatNumber(course.enrolledCount, locale)}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
