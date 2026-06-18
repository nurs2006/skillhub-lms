"use client";

import { AdminHeader } from "@/components/admin/AdminSidebar";
import { CourseForm } from "@/components/admin/CourseForm";
import { Card } from "@/components/ui/Card";
import { useTranslations } from "next-intl";

export function NewCoursePageClient() {
  const t = useTranslations("admin");

  return (
    <>
      <AdminHeader title={t("createNewCourse")} description={t("createNewCourseDesc")} />
      <Card className="p-6">
        <CourseForm mode="create" />
      </Card>
    </>
  );
}
