"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/context/SessionContext";

import Link from "next/link";
import {
  Star,
  Clock,
  Users,
  BookOpen,
  Target,
  CheckCircle2,
  Play,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { Course } from "@/lib/types";
import { useLocaleContext } from "@/context/LocaleProvider";
import { useLocalizedCourse } from "@/lib/i18n/hooks";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Curriculum } from "@/components/courses/Curriculum";
import { InstructorCard } from "@/components/courses/InstructorCard";
import { FadeIn } from "@/components/ui/Motion";
import { useProgress } from "@/context/ProgressContext";
import { formatNumber } from "@/lib/utils/format-number";

interface CourseDetailClientProps {
  course: Course;
}

export function CourseDetailClient({ course: courseProp }: CourseDetailClientProps) {
  const course = useLocalizedCourse(courseProp);
  const t = useTranslations("courses");
  const tCommon = useTranslations("common");
  const { locale } = useLocaleContext();
  const { isEnrolled, enrollInCourse, getCourseProgress, mounted } = useProgress();
  const enrolled = mounted && isEnrolled(course.id);
  const progress = mounted ? getCourseProgress(course.id) : 0;
  const firstLesson = course.lessons[0];

  const { user } = useSession();
  const router = useRouter();

  const handleStart = () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`);
      return;
    }
    if (!enrolled) {
      enrollInCourse(course.id);
    }
  };

  return (
    <div>
      <div
        className={`relative bg-gradient-to-br ${course.coverGradient} py-16 text-white`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge className="bg-white/20 text-white">{course.category}</Badge>
              <Badge className="bg-white/20 text-white">{tCommon(course.level)}</Badge>
            </div>
            <h1 className="mb-4 text-3xl font-bold sm:text-4xl lg:text-5xl">
              {course.title}
            </h1>
            <p className="mb-6 max-w-2xl text-lg text-white/90">
              {course.description}
            </p>
            <div className="flex flex-wrap items-center gap-6 text-sm text-white/80">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-300 text-yellow-300" />
                {course.rating} ({course.reviewCount} {t("reviews")})
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {formatNumber(course.enrolledCount, locale)} {tCommon("students")}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                {course.lessons.length} {t("lessonsCount")}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {course.duration}
              </span>
            </div>
          </FadeIn>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <FadeIn>
              <section>
                <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                  {t("whatYouLearn")}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {course.whatYouWillLearn.map((item) => (
                    <div key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </FadeIn>

            <FadeIn delay={0.1}>
              <section>
                <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                  {t("objectives")}
                </h2>
                <ul className="space-y-2">
                  {course.objectives.map((obj) => (
                    <li
                      key={obj}
                      className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400"
                    >
                      <Target className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </section>
            </FadeIn>

            <FadeIn delay={0.15}>
              <section>
                <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                  {t("targetAudience")}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {course.targetAudience.map((audience) => (
                    <Badge key={audience} variant="outline">
                      {audience}
                    </Badge>
                  ))}
                </div>
              </section>
            </FadeIn>

            <FadeIn delay={0.2}>
              <section>
                <h2 className="mb-6 text-xl font-semibold text-slate-900 dark:text-white">
                  {t("curriculum")}
                </h2>
                <Curriculum course={courseProp} />
              </section>
            </FadeIn>
          </div>

          <div className="space-y-6">
            <FadeIn delay={0.1}>
              <div className="sticky top-24 space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
                  {enrolled && progress > 0 && (
                    <div className="mb-4">
                      <ProgressBar value={progress} showLabel />
                    </div>
                  )}
                  <Link
                    href={`/courses/${course.slug}/lessons/${firstLesson.slug}`}
                    onClick={handleStart}
                  >
                    <Button className="w-full" size="lg">
                      <Play className="h-4 w-4" />
                      {enrolled ? t("continueLearning") : t("startCourse")}
                    </Button>
                  </Link>
                  <div className="mt-4 space-y-2 text-sm text-slate-500">
                    <div className="flex justify-between">
                      <span>{tCommon("lessons")}</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {course.lessons.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("duration")}</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {course.duration}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("level")}</span>
                      <span className="font-medium capitalize text-slate-700 dark:text-slate-300">
                        {tCommon(course.level)}
                      </span>
                    </div>
                  </div>
                </div>
                <InstructorCard instructor={course.instructor} />
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  );
}
