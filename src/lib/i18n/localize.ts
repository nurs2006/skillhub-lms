import type { Course, Lesson } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import kzMessages from "@/messages/kz.json";
import ruMessages from "@/messages/ru.json";

type Messages = typeof kzMessages;

const allMessages: Record<Locale, Messages> = {
  kz: kzMessages,
  ru: ruMessages,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CourseContent = Record<string, any>;

function getCourseContent(slug: string, locale: Locale): CourseContent | undefined {
  const content = allMessages[locale].courseContent as Record<string, CourseContent>;
  return content[slug];
}

function getLessonContent(
  courseContent: CourseContent | undefined,
  lessonSlug: string
): CourseContent | undefined {
  return courseContent?.lessons?.[lessonSlug];
}

function getMaterialTitle(
  lessonContent: CourseContent | undefined,
  materialId: string,
  fallback: string
): string {
  const materials = lessonContent?.materials as Record<string, { title?: string }> | undefined;
  return materials?.[materialId]?.title ?? fallback;
}

export function localizeCourse(course: Course, locale: Locale): Course {
  const content = getCourseContent(course.slug, locale);
  if (!content) return course;

  return {
    ...course,
    title: content.title,
    description: content.description,
    shortDescription: content.shortDescription,
    category: content.category ?? course.category,
    objectives: content.objectives ?? course.objectives,
    whatYouWillLearn: content.whatYouWillLearn ?? course.whatYouWillLearn,
    targetAudience: content.targetAudience ?? course.targetAudience,
    instructor: {
      ...course.instructor,
      name: content.instructor?.name ?? course.instructor.name,
      title: content.instructor?.title ?? course.instructor.title,
      bio: content.instructor?.bio ?? course.instructor.bio,
    },
    lessons: course.lessons.map((lesson) => localizeLesson(lesson, content, locale)),
  };
}

export function localizeLesson(
  lesson: Lesson,
  courseContent?: CourseContent,
  locale?: Locale
): Lesson {
  const content =
    courseContent ??
    (locale ? getCourseContent("excel-from-scratch", locale) : undefined);
  const lessonContent = getLessonContent(content, lesson.slug);
  if (!lessonContent) return lesson;

  return {
    ...lesson,
    title: lessonContent.title,
    description: lessonContent.description,
    notes: lessonContent.notes ?? lesson.notes,
    materials: lesson.materials.map((mat) => ({
      ...mat,
      title: getMaterialTitle(lessonContent, mat.id, mat.title),
    })),
  };
}

export function localizeCourses(courses: Course[], locale: Locale): Course[] {
  return courses.map((c) => localizeCourse(c, locale));
}

export function getCategoryName(categoryId: string, locale: Locale): string | undefined {
  const cats = allMessages[locale].categories as Record<string, { name?: string }>;
  return cats[categoryId]?.name;
}

export function getTestimonial(index: number, locale: Locale) {
  const items = allMessages[locale].testimonials as Array<{
    content: string;
    role: string;
    courseTitle: string;
  }>;
  return items[index];
}

export function getTeamMember(index: number, locale: Locale) {
  const items = allMessages[locale].team as Array<{ role: string; bio: string }>;
  return items[index];
}

export function getMessages(locale: Locale): Messages {
  return allMessages[locale];
}
