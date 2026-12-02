import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/server/with-admin";
import type { Lesson } from "@/lib/types";
import { readCourses, writeCourses } from "@/lib/db/store";
import { buildMaterials, computeDuration } from "@/lib/db/course-helpers";
import type { LessonFormData } from "@/lib/types/admin";
import { generateId, slugify } from "@/lib/utils/slugify";

async function handlePOST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = (await request.json()) as LessonFormData;
    const courses = await readCourses();
    const index = courses.findIndex((c) => c.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (!body.title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const course = courses[index];
    const slug = body.slug || slugify(body.title);

    if (course.lessons.some((l) => l.slug === slug)) {
      return NextResponse.json({ error: "Lesson slug already exists" }, { status: 409 });
    }

    const materials = await buildMaterials(
      body.videoFileId,
      body.pdfFileIds ?? [],
      body.presentationFileIds ?? []
    );

    const newLesson: Lesson = {
      id: generateId("lesson"),
      slug,
      title: body.title,
      description: body.description,
      duration: body.duration || 30,
      order: body.order || course.lessons.length + 1,
      notes: body.notes || "",
      hasVideo: !!body.videoFileId,
      materials,
    };

    const lessons = [...course.lessons, newLesson].sort((a, b) => a.order - b.order);
    const { totalDurationMinutes, duration } = computeDuration(lessons);

    courses[index] = { ...course, lessons, totalDurationMinutes, duration };
    await writeCourses(courses);

    return NextResponse.json(newLesson, { status: 201 });
  } catch (error) {
    console.error("POST lesson:", error);
    return NextResponse.json({ error: "Failed to create lesson" }, { status: 500 });
  }
}

export const runtime = "nodejs";

export const POST = withAdmin(handlePOST, "create_lesson");
