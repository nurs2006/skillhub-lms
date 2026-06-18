"use client";

import type { Course, Lesson } from "@/lib/types";
import { useLocaleContext } from "@/context/LocaleProvider";
import { localizeCourse, localizeLesson } from "@/lib/i18n/localize";

export function useLocalizedCourse(course: Course): Course {
  const { locale } = useLocaleContext();
  return localizeCourse(course, locale);
}

export function useLocalizedCourses(courses: Course[]): Course[] {
  const { locale } = useLocaleContext();
  return courses.map((c) => localizeCourse(c, locale));
}

export function useLocalizedLesson(lesson: Lesson, course: Course): Lesson {
  const { locale } = useLocaleContext();
  const localizedCourse = localizeCourse(course, locale);
  const localized = localizedCourse.lessons.find((l) => l.id === lesson.id);
  return localized ?? localizeLesson(lesson, undefined, locale);
}
