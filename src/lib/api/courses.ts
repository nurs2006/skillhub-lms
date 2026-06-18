import { readCourses } from "@/lib/db/store";
import { categories } from "@/data/categories";
import { testimonials } from "@/data/testimonials";
import { platformStats, teamMembers, defaultStudent } from "@/data/platform";
import type {
  Course,
  Category,
  Testimonial,
  TeamMember,
  PlatformStats,
  StudentProfile,
  Resource,
  SortOption,
} from "@/lib/types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getCoursesData(): Promise<Course[]> {
  return readCourses();
}

export async function getCourses(): Promise<Course[]> {
  await delay(50);
  return getCoursesData();
}

export async function getCourseBySlug(slug: string): Promise<Course | undefined> {
  await delay(50);
  const courses = await getCoursesData();
  return courses.find((c) => c.slug === slug);
}

export async function getCourseById(id: string): Promise<Course | undefined> {
  await delay(50);
  const courses = await getCoursesData();
  return courses.find((c) => c.id === id);
}

export async function getFeaturedCourses(): Promise<Course[]> {
  await delay(50);
  const courses = await getCoursesData();
  return courses.filter((c) => c.featured);
}

export async function searchCourses(
  query: string,
  categoryId?: string,
  sortBy: SortOption = "popular"
): Promise<Course[]> {
  await delay(50);
  let results = [...(await getCoursesData())];

  if (query.trim()) {
    const q = query.toLowerCase();
    results = results.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (categoryId && categoryId !== "all") {
    results = results.filter((c) => c.categoryId === categoryId);
  }

  switch (sortBy) {
    case "popular":
      results.sort((a, b) => b.enrolledCount - a.enrolledCount);
      break;
    case "rating":
      results.sort((a, b) => b.rating - a.rating);
      break;
    case "title":
      results.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "newest":
      break;
  }

  return results;
}

export async function getCategories(): Promise<Category[]> {
  await delay(50);
  const courses = await getCoursesData();
  return categories.map((cat) => ({
    ...cat,
    courseCount: courses.filter((c) => c.categoryId === cat.id).length,
  }));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  await delay(50);
  return testimonials;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  await delay(50);
  const courses = await getCoursesData();
  const lessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);
  return {
    ...platformStats,
    courses: courses.length,
    lessons,
  };
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  await delay(50);
  return teamMembers;
}

export async function getStudentProfile(): Promise<StudentProfile> {
  await delay(50);
  return defaultStudent;
}

export async function getAllResources(): Promise<Resource[]> {
  await delay(50);
  const resources: Resource[] = [];
  const courses = await getCoursesData();

  for (const course of courses) {
    for (const lesson of course.lessons) {
      for (const material of lesson.materials) {
        if (material.type === "pdf" || material.type === "presentation") {
          resources.push({
            id: material.id,
            title: material.title,
            type: material.type,
            courseId: course.id,
            courseTitle: course.title,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            url: material.url,
            fileSize: material.fileSize ?? "N/A",
          });
        }
      }
    }
  }

  return resources;
}

export function getLessonBySlug(course: Course, lessonSlug: string) {
  return course.lessons.find((l) => l.slug === lessonSlug);
}

export function getAdjacentLessons(course: Course, lessonId: string) {
  const index = course.lessons.findIndex((l) => l.id === lessonId);
  return {
    previous: index > 0 ? course.lessons[index - 1] : null,
    next: index < course.lessons.length - 1 ? course.lessons[index + 1] : null,
  };
}
