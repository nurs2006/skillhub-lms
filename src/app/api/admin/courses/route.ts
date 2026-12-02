import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/server/with-admin";
import type { Course } from "@/lib/types";
import { readCourses, writeCourses } from "@/lib/db/store";
import { formToCourse } from "@/lib/db/course-helpers";
import type { CourseFormData } from "@/lib/types/admin";
import { generateId, slugify } from "@/lib/utils/slugify";

async function handleGET() {
  try {
    const courses = await readCourses();
    return NextResponse.json(courses);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

async function handlePOST(request: Request) {
  try {
    const body = (await request.json()) as CourseFormData;
    if (!body.title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const courses = await readCourses();
    const slug = body.slug || slugify(body.title);

    if (courses.some((c) => c.slug === slug)) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    }

    const newCourse: Course = {
      id: generateId("course"),
      ...formToCourse({ ...body, slug }),
    };

    courses.push(newCourse);
    await writeCourses(courses);

    return NextResponse.json(newCourse, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/courses:", error);
    return NextResponse.json({ error: "Failed to create course" }, { status: 500 });
  }
}

export const runtime = "nodejs";

export const GET = withAdmin(handleGET);
export const POST = withAdmin(handlePOST, "create_course");
