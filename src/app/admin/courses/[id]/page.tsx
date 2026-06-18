"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { CourseForm } from "@/components/admin/CourseForm";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Course } from "@/lib/types";
import { useTranslations } from "next-intl";

export default function EditCoursePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tLessons = useTranslations("lessons");
  const [course, setCourse] = useState<Course | null>(null);
  const [tab, setTab] = useState<"details" | "lessons">("lessons");

  const load = () => {
    fetch(`/api/admin/courses/${id}`)
      .then((r) => r.json())
      .then(setCourse);
  };

  useEffect(() => {
    load();
  }, [id]);

  const deleteLesson = async (lessonId: string, title: string) => {
    if (!confirm(t("deleteLessonConfirm", { title }))) return;
    await fetch(`/api/admin/courses/${id}/lessons/${lessonId}`, { method: "DELETE" });
    load();
    router.refresh();
  };

  if (!course) {
    return <p className="text-slate-500">{t("loadingCourse")}</p>;
  }

  return (
    <>
      <AdminHeader
        title={course.title}
        description={`${course.lessons.length} ${tCommon("lessons")}`}
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link href={`/courses/${course.slug}`} target="_blank">
          <Button variant="outline" size="sm">
            <ExternalLink className="h-4 w-4" />
            {tCommon("preview")}
          </Button>
        </Link>
        <div className="flex rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setTab("lessons")}
            className={`px-4 py-2 text-sm font-medium ${
              tab === "lessons"
                ? "bg-brand-600 text-white"
                : "text-slate-600 dark:text-slate-400"
            } rounded-l-lg`}
          >
            {t("lessonsTab")} ({course.lessons.length})
          </button>
          <button
            onClick={() => setTab("details")}
            className={`px-4 py-2 text-sm font-medium ${
              tab === "details"
                ? "bg-brand-600 text-white"
                : "text-slate-600 dark:text-slate-400"
            } rounded-r-lg`}
          >
            {t("detailsTab")}
          </button>
        </div>
      </div>

      {tab === "details" ? (
        <Card className="p-6">
          <CourseForm course={course} mode="edit" />
        </Card>
      ) : (
        <div>
          <div className="mb-4">
            <Link href={`/admin/courses/${id}/lessons/new`}>
              <Button size="sm">
                <Plus className="h-4 w-4" />
                {t("addLesson")}
              </Button>
            </Link>
          </div>

          {course.lessons.length === 0 ? (
            <Card className="p-8 text-center text-slate-500">{t("noLessons")}</Card>
          ) : (
            <div className="space-y-3">
              {course.lessons
                .sort((a, b) => a.order - b.order)
                .map((lesson, index) => (
                  <Card key={lesson.id} className="flex items-center gap-4 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold dark:bg-slate-800">
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {lesson.title}
                      </p>
                      <p className="text-sm text-slate-500">
                        {lesson.duration} {tCommon("min")} &middot; {lesson.materials.length}{" "}
                        {t("files")}
                        {lesson.hasVideo && ` &middot; ${tLessons("video")}`}
                      </p>
                    </div>
                    <Link href={`/admin/courses/${id}/lessons/${lesson.id}`}>
                      <Button variant="outline" size="sm">
                        <Pencil className="h-4 w-4" />
                        {tCommon("edit")}
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() => deleteLesson(lesson.id, lesson.title)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Card>
                ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
