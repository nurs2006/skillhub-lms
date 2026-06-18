import { NextResponse } from "next/server";
import { readCourses } from "@/lib/db/store";

export async function GET() {
  try {
    const courses = await readCourses();
    return NextResponse.json(courses);
  } catch (error) {
    console.error("GET /api/courses:", error);
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}
