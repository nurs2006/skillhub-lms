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

import { useSession } from "@/context/SessionContext";

/** Ключ старой версии, где прогресс жил только в браузере. Используется один раз для переноса на сервер (риск R-07). */
const LEGACY_STORAGE_KEY = "skillhub-progress";

const emptyProgress: StudentProgress = { enrolledCourseIds: [], courses: {} };

interface ProgressContextType {
  progress: StudentProgress;
  isEnrolled: (courseId: string) => boolean;
  enrollInCourse: (courseId: string) => void;
  markLessonComplete: (courseId: string, lessonId: string) => void;
  recordLessonVisit: (courseId: string, lessonId: string) => void;
  isLessonComplete: (courseId: string, lessonId: string) => boolean;
  getCourseProgress: (courseId: string) => number;
  getCompletedCount: (courseId: string) => number;
  getRecentActivity: () => Activity[];
  mounted: boolean;
  saveError: boolean;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useSession();
  const [progress, setProgress] = useState<StudentProgress>(emptyProgress);
  const [mounted, setMounted] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then(setCourses)
      .catch(() => {});
  }, []);

  // US-04: прогресс загружается с сервера после входа.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      setProgress(emptyProgress);
      setMounted(true);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) {
          const res = await fetch("/api/progress/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: legacy,
          });
          if (res.ok) window.localStorage.removeItem(LEGACY_STORAGE_KEY);
        }
      } catch {
        // перенос не критичен — повторится при следующем входе
      }
      const res = await fetch("/api/progress", { cache: "no-store" });
      if (!cancelled && res.ok) setProgress(await res.json());
      if (!cancelled) setMounted(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, loading]);

  const send = useCallback(
    async (action: "enroll" | "visit" | "complete", courseId: string, lessonId?: string) => {
      if (!user) return;
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, courseId, lessonId }),
        });
        if (!res.ok) throw new Error(String(res.status));
        setProgress(await res.json());
        setSaveError(false);
      } catch {
        setSaveError(true);
      }
    },
    [user]
  );

  /** Оптимистичное обновление интерфейса; источник истины — ответ сервера. */
  const persist = useCallback((updated: StudentProgress) => {
    setProgress(updated);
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
      void send("enroll", courseId);
    },
    [progress, persist, send]
  );

  const markLessonComplete = useCallback(
    (courseId: string, lessonId: string) => {
      const courseProgress = progress.courses[courseId] ?? {
        courseId,
        completedLessonIds: [],
        startedAt: new Date().toISOString(),
        lastAccessedAt: new Date().toISOString(),
      };
      if (courseProgress.completedLessonIds.includes(lessonId)) {
        return;
      }
      const updated: StudentProgress = {
        enrolledCourseIds: progress.enrolledCourseIds.includes(courseId)
          ? progress.enrolledCourseIds
          : [...progress.enrolledCourseIds, courseId],
        courses: {
          ...progress.courses,
          [courseId]: {
            ...courseProgress,
            completedLessonIds: [...courseProgress.completedLessonIds, lessonId],
            lastAccessedAt: new Date().toISOString(),
            lastLessonId: lessonId,
          },
        },
      };
      persist(updated);
      void send("complete", courseId, lessonId);
    },
    [progress, persist, send]
  );

  const recordLessonVisit = useCallback(
    (courseId: string, lessonId: string) => {
      void send("visit", courseId, lessonId);
    },
    [send]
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
        recordLessonVisit,
        isLessonComplete,
        getCourseProgress,
        getCompletedCount,
        getRecentActivity,
        mounted,
        saveError,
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
