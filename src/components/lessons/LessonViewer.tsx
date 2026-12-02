"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/context/SessionContext";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Presentation,
  Download,
  CheckCircle2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { Course, Lesson } from "@/lib/types";
import { useLocalizedCourse, useLocalizedLesson } from "@/lib/i18n/hooks";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useProgress } from "@/context/ProgressContext";
import { FadeIn } from "@/components/ui/Motion";
import { AskQuestion } from "@/components/questions/AskQuestion";

interface LessonViewerProps {
  course: Course;
  lesson: Lesson;
  previous: Lesson | null;
  next: Lesson | null;
}

function isRealMedia(url: string): boolean {
  return url.startsWith("/uploads/");
}

export function LessonViewer({ course: courseProp, lesson: lessonProp, previous, next }: LessonViewerProps) {
  const course = useLocalizedCourse(courseProp);
  const lesson = useLocalizedLesson(lessonProp, courseProp);
  const tLessons = useTranslations("lessons");
  const tCommon = useTranslations("common");
  const { isLessonComplete, markLessonComplete, recordLessonVisit, mounted, saveError } = useProgress();
  const { user } = useSession();
  const router = useRouter();
  const completed = mounted && isLessonComplete(course.id, lesson.id);

  // US-05: запоминаем последний открытый урок на сервере.
  useEffect(() => {
    if (user) recordLessonVisit(courseProp.id, lessonProp.id);
  }, [user, courseProp.id, lessonProp.id, recordLessonVisit]);

  const previousTitle =
    previous && course.lessons.find((l) => l.id === previous.id)?.title;
  const nextTitle = next && course.lessons.find((l) => l.id === next.id)?.title;

  const videoMaterial = lesson.materials.find((m) => m.type === "video");
  const pdfMaterials = lesson.materials.filter((m) => m.type === "pdf");
  const presentationMaterials = lesson.materials.filter(
    (m) => m.type === "presentation"
  );

  const handleMarkComplete = () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/courses/${course.slug}/lessons/${lesson.slug}`)}`);
      return;
    }
    markLessonComplete(course.id, lesson.id);
  };

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-sm text-brand-600 dark:text-brand-400">
              {course.title} &middot; {tLessons("lesson")} {lesson.order}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              {lesson.title}
            </h1>
            <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
              {lesson.description}
            </p>
          </div>
          <Button
            variant={completed ? "secondary" : "primary"}
            onClick={handleMarkComplete}
            disabled={completed}
          >
            <CheckCircle2 className="h-4 w-4" />
            {completed ? tLessons("completed") : tLessons("markComplete")}
          </Button>
          {saveError ? (
            <p role="alert" className="w-full text-sm text-red-600 dark:text-red-400">
              {tLessons("saveError")}
            </p>
          ) : null}
        </div>
      </FadeIn>

      {videoMaterial && (
        <FadeIn delay={0.1}>
          <Card className="overflow-hidden">
            {isRealMedia(videoMaterial.url) ? (
              <video
                src={videoMaterial.url}
                controls
                className="aspect-video w-full bg-black"
                preload="metadata"
              >
                Your browser does not support video playback.
              </video>
            ) : (
              <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                <div className="text-center">
                  <p className="text-lg font-medium text-white">{videoMaterial.title}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    {tLessons("uploadVideoHint")} &middot;{" "}
                    {videoMaterial.fileSize}
                  </p>
                </div>
              </div>
            )}
            <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {videoMaterial.title}
              </p>
            </div>
          </Card>
        </FadeIn>
      )}

      {pdfMaterials.length > 0 && (
        <FadeIn delay={0.15}>
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
              <FileText className="h-5 w-5 text-red-500" />
              {tLessons("pdfMaterials")}
            </h2>
            <div className="space-y-3">
              {pdfMaterials.map((material) => (
                <Card key={material.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                      <FileText className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {material.title}
                      </p>
                      <p className="text-sm text-slate-500">{material.fileSize}</p>
                    </div>
                  </div>
                  <a href={material.url} download target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                      {tCommon("download")}
                    </Button>
                  </a>
                </Card>
              ))}
            </div>
          </section>
        </FadeIn>
      )}

      {presentationMaterials.length > 0 && (
        <FadeIn delay={0.2}>
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
              <Presentation className="h-5 w-5 text-purple-500" />
              {tLessons("presentations")}
            </h2>
            <div className="space-y-3">
              {presentationMaterials.map((material) => (
                <Card key={material.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                      <Presentation className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {material.title}
                      </p>
                      <p className="text-sm text-slate-500">{material.fileSize}</p>
                    </div>
                  </div>
                  <a href={material.url} download target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                      {tCommon("download")}
                    </Button>
                  </a>
                </Card>
              ))}
            </div>
          </section>
        </FadeIn>
      )}

      <FadeIn delay={0.25}>
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            {tLessons("lessonNotes")}
          </h2>
          <Card className="p-6">
            <p className="leading-relaxed text-slate-600 dark:text-slate-400">
              {lesson.notes}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {lesson.hasVideo && <Badge variant="video">{tLessons("video")}</Badge>}
              {pdfMaterials.length > 0 && (
                <Badge variant="pdf">
                  {pdfMaterials.length} PDF
                </Badge>
              )}
              {presentationMaterials.length > 0 && (
                <Badge variant="presentation">
                  {presentationMaterials.length} {tLessons("presentations")}
                </Badge>
              )}
            </div>
          </Card>
        </section>
      </FadeIn>

      <AskQuestion courseId={courseProp.id} lessonId={lessonProp.id} />

      <div className="flex items-center justify-between border-t border-slate-200 pt-6 dark:border-slate-800">
        {previous ? (
          <Link href={`/courses/${course.slug}/lessons/${previous.slug}`}>
            <Button variant="outline">
              <ChevronLeft className="h-4 w-4" />
              {previousTitle ?? previous.title}
            </Button>
          </Link>
        ) : (
          <div />
        )}
        {next ? (
          <Link href={`/courses/${course.slug}/lessons/${next.slug}`}>
            <Button>
              {nextTitle ?? next.title}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        ) : (
          <Link href={`/courses/${course.slug}`}>
            <Button variant="secondary">{tLessons("backToCourse")}</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
