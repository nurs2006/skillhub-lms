import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/server/with-admin";
import { readCourses, writeCourses } from "@/lib/db/store";
import { buildMaterials, computeDuration } from "@/lib/db/course-helpers";
import type { LessonFormData } from "@/lib/types/admin";
import { slugify } from "@/lib/utils/slugify";

async function handlePUT(
  request: Request,
  { params }: { params: Promise<{ id: string; lessonId: string }> }
) {
  try {
    const { id, lessonId } = await params;
    const body = (await request.json()) as LessonFormData;
    const courses = await readCourses();
    const courseIndex = courses.findIndex((c) => c.id === id);

    if (courseIndex === -1) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const course = courses[courseIndex];
    const lessonIndex = course.lessons.findIndex((l) => l.id === lessonId);

    if (lessonIndex === -1) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const slug = body.slug || slugify(body.title);
    if (course.lessons.some((l) => l.slug === slug && l.id !== lessonId)) {
      return NextResponse.json({ error: "Lesson slug already exists" }, { status: 409 });
    }

    const materials = await buildMaterials(
      body.videoFileId,
      body.pdfFileIds ?? [],
      body.presentationFileIds ?? []
    );

    const updatedLesson = {
      ...course.lessons[lessonIndex],
      title: body.title,
      slug,
      description: body.description,
      duration: body.duration,
      order: body.order,
      notes: body.notes,
      hasVideo: !!body.videoFileId,
      materials,
    };

    const lessons = [...course.lessons];
    lessons[lessonIndex] = updatedLesson;
    lessons.sort((a, b) => a.order - b.order);

    const { totalDurationMinutes, duration } = computeDuration(lessons);
    courses[courseIndex] = { ...course, lessons, totalDurationMinutes, duration };
    await writeCourses(courses);

    return NextResponse.json(updatedLesson);
  } catch (error) {
    console.error("PUT lesson:", error);
    return NextResponse.json({ error: "Failed to update lesson" }, { status: 500 });
  }
}

async function handleDELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; lessonId: string }> }
) {
  try {
    const { id, lessonId } = await params;
    const courses = await readCourses();
    const courseIndex = courses.findIndex((c) => c.id === id);

    if (courseIndex === -1) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const course = courses[courseIndex];
    const lessons = course.lessons.filter((l) => l.id !== lessonId);

    if (lessons.length === course.lessons.length) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const reordered = lessons.map((l, i) => ({ ...l, order: i + 1 }));
    const { totalDurationMinutes, duration } = computeDuration(reordered);

    courses[courseIndex] = {
      ...course,
      lessons: reordered,
      totalDurationMinutes,
      duration,
    };
    await writeCourses(courses);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete lesson" }, { status: 500 });
  }
}

export const runtime = "nodejs";

export const PUT = withAdmin(handlePUT, "update_lesson");
export const DELETE = withAdmin(handleDELETE, "delete_lesson");
