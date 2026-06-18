"use client";

import Link from "next/link";
import { BookOpen, Upload, Plus, Layers } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Course } from "@/lib/types";
import type { UploadedFile } from "@/lib/types/admin";
import { useTranslations } from "next-intl";

interface AdminDashboardClientProps {
  courses: Course[];
  uploads: UploadedFile[];
}

export function AdminDashboardClient({ courses, uploads }: AdminDashboardClientProps) {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);

  const stats = [
    { label: t("totalCourses"), value: courses.length, icon: BookOpen },
    { label: t("totalLessons"), value: totalLessons, icon: Layers },
    { label: t("uploadedFiles"), value: uploads.length, icon: Upload },
  ];

  return (
    <>
      <AdminHeader title={t("dashboardTitle")} description={t("dashboardDesc")} />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400">
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </div>
                <div className="text-sm text-slate-500">{stat.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        <Link href="/admin/courses/new">
          <Button>
            <Plus className="h-4 w-4" />
            {t("newCourse")}
          </Button>
        </Link>
        <Link href="/admin/uploads">
          <Button variant="outline">
            <Upload className="h-4 w-4" />
            {t("uploadFiles")}
          </Button>
        </Link>
      </div>

      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          {t("recentCourses")}
        </h2>
        {courses.length === 0 ? (
          <p className="text-slate-500">{t("noCoursesYet")}</p>
        ) : (
          <div className="space-y-3">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/admin/courses/${course.id}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-4 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {course.title}
                  </p>
                  <p className="text-sm text-slate-500">
                    {course.lessons.length} {tCommon("lessons")} &middot; {course.duration}
                  </p>
                </div>
                <span className="text-sm text-brand-600">{tCommon("manage")} →</span>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
