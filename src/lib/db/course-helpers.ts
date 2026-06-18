import type { Course, Lesson, LessonMaterial } from "@/lib/types";
import type { CourseFormData } from "@/lib/types/admin";
import { defaultInstructor } from "@/data/courses";
import { categories } from "@/data/categories";
import { getUploadById } from "@/lib/db/store";
import { generateId, slugify } from "@/lib/utils/slugify";

export function computeDuration(lessons: { duration: number }[]): {
  totalDurationMinutes: number;
  duration: string;
} {
  const total = lessons.reduce((sum, l) => sum + l.duration, 0);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  const duration =
    hours > 0 ? `${hours} hour${hours !== 1 ? "s" : ""} ${mins} min` : `${mins} min`;
  return { totalDurationMinutes: total, duration };
}

export async function buildMaterials(
  videoFileId?: string,
  pdfFileIds: string[] = [],
  presentationFileIds: string[] = []
): Promise<LessonMaterial[]> {
  const materials: LessonMaterial[] = [];

  if (videoFileId) {
    const file = await getUploadById(videoFileId);
    if (file) {
      materials.push({
        id: generateId("mat"),
        type: "video",
        title: file.originalName.replace(/\.[^.]+$/, ""),
        url: file.url,
        fileSize: file.fileSize,
      });
    }
  }

  for (const id of pdfFileIds) {
    const file = await getUploadById(id);
    if (file) {
      materials.push({
        id: generateId("mat"),
        type: "pdf",
        title: file.originalName.replace(/\.[^.]+$/, ""),
        url: file.url,
        fileSize: file.fileSize,
      });
    }
  }

  for (const id of presentationFileIds) {
    const file = await getUploadById(id);
    if (file) {
      materials.push({
        id: generateId("mat"),
        type: "presentation",
        title: file.originalName.replace(/\.[^.]+$/, ""),
        url: file.url,
        fileSize: file.fileSize,
      });
    }
  }

  return materials;
}

export function formToCourse(
  body: CourseFormData,
  lessons: Lesson[] = [],
  existing?: Course
): Omit<Course, "id"> {
  const category = categories.find((c) => c.id === body.categoryId);
  const { totalDurationMinutes, duration } = computeDuration(lessons);

  return {
    slug: body.slug || slugify(body.title),
    title: body.title,
    description: body.description,
    shortDescription: body.shortDescription || body.description.slice(0, 120),
    coverImage: existing?.coverImage ?? "/images/courses/default-cover.jpg",
    coverGradient: body.coverGradient || "from-brand-600 via-brand-500 to-emerald-400",
    category: category?.name ?? "General",
    categoryId: body.categoryId,
    level: body.level,
    duration,
    totalDurationMinutes,
    lessons,
    instructor: {
      ...(existing?.instructor ?? defaultInstructor),
      name: body.instructorName || defaultInstructor.name,
      title: body.instructorTitle || defaultInstructor.title,
      bio: body.instructorBio || defaultInstructor.bio,
    },
    featured: body.featured,
    enrolledCount: existing?.enrolledCount ?? 0,
    rating: existing?.rating ?? 0,
    reviewCount: existing?.reviewCount ?? 0,
    tags: body.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    objectives: body.objectives
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean),
    whatYouWillLearn: body.whatYouWillLearn
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean),
    targetAudience: body.targetAudience
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean),
  };
}
