"use client";

import Link from "next/link";
import {
  Play,
  FileText,
  Presentation,
  CheckCircle2,
  Lock,
  Clock,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { Course, Lesson } from "@/lib/types";
import { useLocalizedCourse } from "@/lib/i18n/hooks";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useProgress } from "@/context/ProgressContext";
import { cn } from "@/lib/utils/cn";

interface CurriculumProps {
  course: Course;
}

type MaterialBadgeType = "video" | "pdf" | "presentation";

function getMaterialBadges(lesson: Lesson) {
  const types = new Set(lesson.materials.map((m) => m.type));
  const badges: { type: MaterialBadgeType; variant: "video" | "pdf" | "presentation" }[] = [];
  if (types.has("video")) badges.push({ type: "video", variant: "video" });
  if (types.has("pdf")) badges.push({ type: "pdf", variant: "pdf" });
  if (types.has("presentation"))
    badges.push({ type: "presentation", variant: "presentation" });
  return badges;
}

export function Curriculum({ course: courseProp }: CurriculumProps) {
  const course = useLocalizedCourse(courseProp);
  const tLessons = useTranslations("lessons");
  const tCommon = useTranslations("common");
  const { isLessonComplete, mounted } = useProgress();

  const getBadgeLabel = (type: MaterialBadgeType) => {
    switch (type) {
      case "video":
        return tLessons("video");
      case "pdf":
        return "PDF";
      case "presentation":
        return tLessons("presentations");
    }
  };

  return (
    <div className="space-y-3">
      {course.lessons.map((lesson, index) => {
        const completed = mounted && isLessonComplete(course.id, lesson.id);
        const badges = getMaterialBadges(lesson);

        return (
          <Link
            key={lesson.id}
            href={`/courses/${course.slug}/lessons/${lesson.slug}`}
          >
            <Card
              hover
              className={cn(
                "flex items-center gap-4 p-4",
                completed && "border-brand-200 dark:border-brand-800"
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  completed
                    ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                )}
              >
                {completed ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  index + 1
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h4 className="font-medium text-slate-900 dark:text-white">
                    {lesson.title}
                  </h4>
                  {lesson.hasVideo && (
                    <Play className="h-3.5 w-3.5 text-blue-500" />
                  )}
                </div>
                <p className="mb-2 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">
                  {lesson.description}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {badges.map((b) => (
                    <Badge key={b.type} variant={b.variant}>
                      {b.type === "video" && <Play className="mr-1 h-3 w-3" />}
                      {b.type === "pdf" && <FileText className="mr-1 h-3 w-3" />}
                      {b.type === "presentation" && (
                        <Presentation className="mr-1 h-3 w-3" />
                      )}
                      {getBadgeLabel(b.type)}
                    </Badge>
                  ))}
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3 w-3" />
                    {lesson.duration} {tCommon("min")}
                  </span>
                </div>
              </div>

              {!mounted ? (
                <Lock className="h-4 w-4 shrink-0 text-slate-300" />
              ) : completed ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-500" />
              ) : null}
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
