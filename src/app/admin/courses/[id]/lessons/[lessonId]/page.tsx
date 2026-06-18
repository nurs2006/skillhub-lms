"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { LessonForm } from "@/components/admin/LessonForm";
import { Card } from "@/components/ui/Card";
import type { Course, Lesson } from "@/lib/types";

export default function EditLessonPage() {
  const { id, lessonId } = useParams<{ id: string; lessonId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    fetch(`/api/admin/courses/${id}`)
      .then((r) => r.json())
      .then((c: Course) => {
        setCourse(c);
        setLesson(c.lessons.find((l) => l.id === lessonId) ?? null);
      });
  }, [id, lessonId]);

  if (!lesson) {
    return <p className="text-slate-500">Loading lesson...</p>;
  }

  return (
    <>
      <AdminHeader
        title={`Edit: ${lesson.title}`}
        description={course ? `Course: ${course.title}` : ""}
      />
      <Card className="p-6">
        <LessonForm
          courseId={id}
          lesson={lesson}
          nextOrder={lesson.order}
          mode="edit"
        />
      </Card>
    </>
  );
}
