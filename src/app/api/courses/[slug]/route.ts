import { NextResponse } from "next/server";
import { readCourses } from "@/lib/db/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const courses = await readCourses();
    const course = courses.find((c) => c.slug === slug);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json(course);
  } catch (error) {
    console.error("GET /api/courses/[slug]:", error);
    return NextResponse.json({ error: "Failed to fetch course" }, { status: 500 });
  }
}
