"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { StudentProgress, Activity, Course } from "@/lib/types";
import { calculateProgress } from "@/lib/utils/cn";

const STORAGE_KEY = "skillhub-progress";

const defaultProgress: StudentProgress = {
  enrolledCourseIds: ["course-excel"],
  courses: {
    "course-excel": {
      courseId: "course-excel",
      completedLessonIds: [],
      startedAt: new Date().toISOString(),
      lastAccessedAt: new Date().toISOString(),
    },
  },
};

interface ProgressContextType {
  progress: StudentProgress;
  isEnrolled: (courseId: string) => boolean;
  enrollInCourse: (courseId: string) => void;
  markLessonComplete: (courseId: string, lessonId: string) => void;
  isLessonComplete: (courseId: string, lessonId: string) => boolean;
  getCourseProgress: (courseId: string) => number;
  getCompletedCount: (courseId: string) => number;
  getRecentActivity: () => Activity[];
  mounted: boolean;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<StudentProgress>(defaultProgress);
  const [mounted, setMounted] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setProgress(JSON.parse(stored));
      } catch {
        setProgress(defaultProgress);
      }
    }
    fetch("/api/courses")
      .then((r) => r.json())
      .then(setCourses)
      .catch(() => {});
  }, []);

  const persist = useCallback((updated: StudentProgress) => {
    setProgress(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const isEnrolled = useCallback(
    (courseId: string) => progress.enrolledCourseIds.includes(courseId),
    [progress.enrolledCourseIds]
  );

  const enrollInCourse = useCallback(
    (courseId: string) => {
      if (progress.enrolledCourseIds.includes(courseId)) return;
      const updated: StudentProgress = {
        ...progress,
        enrolledCourseIds: [...progress.enrolledCourseIds, courseId],
        courses: {
          ...progress.courses,
          [courseId]: {
            courseId,
            completedLessonIds: [],
            startedAt: new Date().toISOString(),
            lastAccessedAt: new Date().toISOString(),
          },
        },
      };
      persist(updated);
    },
    [progress, persist]
  );

  const markLessonComplete = useCallback(
    (courseId: string, lessonId: string) => {
      const courseProgress = progress.courses[courseId];
      if (!courseProgress || courseProgress.completedLessonIds.includes(lessonId)) {
        return;
      }
      const updated: StudentProgress = {
        ...progress,
        courses: {
          ...progress.courses,
          [courseId]: {
            ...courseProgress,
            completedLessonIds: [...courseProgress.completedLessonIds, lessonId],
            lastAccessedAt: new Date().toISOString(),
          },
        },
      };
      persist(updated);
    },
    [progress, persist]
  );

  const isLessonComplete = useCallback(
    (courseId: string, lessonId: string) => {
      return progress.courses[courseId]?.completedLessonIds.includes(lessonId) ?? false;
    },
    [progress.courses]
  );

  const getCourseProgress = useCallback(
    (courseId: string) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return 0;
      const completed = progress.courses[courseId]?.completedLessonIds.length ?? 0;
      return calculateProgress(completed, course.lessons.length);
    },
    [progress.courses, courses]
  );

  const getCompletedCount = useCallback(
    (courseId: string) => {
      return progress.courses[courseId]?.completedLessonIds.length ?? 0;
    },
    [progress.courses]
  );

  const getRecentActivity = useCallback((): Activity[] => {
    const activities: Activity[] = [];

    for (const courseId of progress.enrolledCourseIds) {
      const course = courses.find((c) => c.id === courseId);
      if (!course) continue;

      const courseProgress = progress.courses[courseId];
      if (!courseProgress) continue;

      for (const lessonId of courseProgress.completedLessonIds) {
        const lesson = course.lessons.find((l) => l.id === lessonId);
        if (lesson) {
          activities.push({
            id: `activity-${lessonId}`,
            type: "lesson_completed",
            title: lesson.title,
            courseId,
            courseTitle: course.title,
            timestamp: courseProgress.lastAccessedAt,
          });
        }
      }

      if (courseProgress.completedLessonIds.length === 0) {
        activities.push({
          id: `activity-start-${courseId}`,
          type: "course_started",
          title: course.title,
          courseId,
          courseTitle: course.title,
          timestamp: courseProgress.startedAt,
        });
      }
    }

    return activities.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [progress, courses]);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        isEnrolled,
        enrollInCourse,
        markLessonComplete,
        isLessonComplete,
        getCourseProgress,
        getCompletedCount,
        getRecentActivity,
        mounted,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return context;
}
