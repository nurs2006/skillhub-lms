import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/server/with-admin";
import type { Course } from "@/lib/types";
import { readCourses, writeCourses } from "@/lib/db/store";
import { formToCourse } from "@/lib/db/course-helpers";
import type { CourseFormData } from "@/lib/types/admin";
import { slugify } from "@/lib/utils/slugify";

async function handleGET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const courses = await readCourses();
    const course = courses.find((c) => c.id === id);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json(course);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch course" }, { status: 500 });
  }
}

async function handlePUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = (await request.json()) as CourseFormData;
    const courses = await readCourses();
    const index = courses.findIndex((c) => c.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const existing = courses[index];
    const slug = body.slug || slugify(body.title);

    if (courses.some((c) => c.slug === slug && c.id !== id)) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    }

    const updated: Course = {
      id: existing.id,
      ...formToCourse({ ...body, slug }, existing.lessons, existing),
    };

    courses[index] = updated;
    await writeCourses(courses);

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/admin/courses/[id]:", error);
    return NextResponse.json({ error: "Failed to update course" }, { status: 500 });
  }
}

async function handleDELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const courses = await readCourses();
    const filtered = courses.filter((c) => c.id !== id);

    if (filtered.length === courses.length) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    await writeCourses(filtered);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete course" }, { status: 500 });
  }
}

export const runtime = "nodejs";

export const GET = withAdmin(handleGET);
export const PUT = withAdmin(handlePUT, "update_course");
export const DELETE = withAdmin(handleDELETE, "delete_course");
