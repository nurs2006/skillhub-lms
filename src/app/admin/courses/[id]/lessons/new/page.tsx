"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { LessonForm } from "@/components/admin/LessonForm";
import { Card } from "@/components/ui/Card";
import type { Course } from "@/lib/types";

export default function NewLessonPage() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    fetch(`/api/admin/courses/${id}`)
      .then((r) => r.json())
      .then(setCourse);
  }, [id]);

  return (
    <>
      <AdminHeader
        title="Add New Lesson"
        description={course ? `Adding to: ${course.title}` : "Loading..."}
      />
      <Card className="p-6">
        <LessonForm
          courseId={id}
          nextOrder={(course?.lessons.length ?? 0) + 1}
          mode="create"
        />
      </Card>
    </>
  );
}
