"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, BookOpen } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Course } from "@/lib/types";
import { useTranslations } from "next-intl";

export default function AdminCoursesPage() {
  const router = useRouter();
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch("/api/admin/courses")
      .then((r) => r.json())
      .then(setCourses)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(t("deleteCourseConfirm", { title }))) return;
    await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    load();
    router.refresh();
  };

  return (
    <>
      <AdminHeader title={t("courseManagement")} description={t("courseManagementDesc")} />

      <div className="mb-6">
        <Link href="/admin/courses/new">
          <Button>
            <Plus className="h-4 w-4" />
            {t("newCourse")}
          </Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-slate-500">{tCommon("loading")}</p>
      ) : courses.length === 0 ? (
        <Card className="flex flex-col items-center p-12 text-center">
          <BookOpen className="mb-4 h-12 w-12 text-slate-300" />
          <h3 className="mb-2 text-lg font-semibold">{t("noCoursesTitle")}</h3>
          <p className="mb-4 text-slate-500">{t("noCoursesDesc")}</p>
          <Link href="/admin/courses/new">
            <Button>{t("createCourse")}</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id} className="overflow-hidden">
              <div className={`h-24 bg-gradient-to-r ${course.coverGradient}`} />
              <div className="p-5">
                <h3 className="mb-1 font-semibold text-slate-900 dark:text-white">
                  {course.title}
                </h3>
                <p className="mb-4 text-sm text-slate-500">
                  {course.lessons.length} {tCommon("lessons")} &middot; {course.level} &middot;{" "}
                  {course.featured ? tCommon("featured") : t("standard")}
                </p>
                <div className="flex gap-2">
                  <Link href={`/admin/courses/${course.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Pencil className="h-4 w-4" />
                      {tCommon("manage")}
                    </Button>
                  </Link>
                  <Link href={`/courses/${course.slug}`}>
                    <Button variant="ghost" size="sm">
                      {tCommon("view")}
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500"
                    onClick={() => handleDelete(course.id, course.title)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
