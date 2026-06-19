"use client";

import Link from "next/link";
import { Star, Clock, Users, BookOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Course } from "@/lib/types";
import { useLocaleContext } from "@/context/LocaleProvider";
import { useLocalizedCourses } from "@/lib/i18n/hooks";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/Motion";
import { formatNumber } from "@/lib/utils/format-number";

interface FeaturedCoursesProps {
  courses: Course[];
}

export function FeaturedCourses({ courses }: FeaturedCoursesProps) {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");
  const { locale } = useLocaleContext();
  const localizedCourses = useLocalizedCourses(courses);

  if (localizedCourses.length === 0) return null;

  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">
              {t("featuredTitle")}
            </h2>
            <p className="mx-auto max-w-2xl text-slate-600 dark:text-slate-400">
              {t("featuredSubtitle")}
            </p>
          </div>
        </FadeIn>

        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {localizedCourses.map((course) => (
            <StaggerItem key={course.id}>
              <Link href={`/courses/${course.slug}`}>
                <Card hover className="h-full overflow-hidden">
                  <div
                    className={`h-44 bg-gradient-to-br ${course.coverGradient} flex items-center justify-center`}
                  >
                    <BookOpen className="h-16 w-16 text-white/80" />
                  </div>
                  <div className="p-5">
                    <div className="mb-2 flex items-center gap-2">
                      <Badge variant="outline">{course.category}</Badge>
                      <Badge>{tCommon(course.level)}</Badge>
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                      {course.title}
                    </h3>
                    <p className="mb-4 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                      {course.shortDescription}
                    </p>
                    <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {course.rating}
                        </span>
                        <span>({course.reviewCount})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {course.duration}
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
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
