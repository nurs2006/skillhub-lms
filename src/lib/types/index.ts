export type MaterialType = "video" | "pdf" | "presentation";

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type ActivityType = "lesson_completed" | "course_started" | "resource_downloaded";

export interface LessonMaterial {
  id: string;
  type: MaterialType;
  title: string;
  url: string;
  fileSize?: string;
}

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  description: string;
  duration: number;
  order: number;
  materials: LessonMaterial[];
  notes: string;
  hasVideo: boolean;
}

export interface Instructor {
  id: string;
  name: string;
  title: string;
  bio: string;
  avatar: string;
  coursesCount: number;
  studentsCount: number;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  shortDescription: string;
  coverImage: string;
  coverGradient: string;
  category: string;
  categoryId: string;
  level: CourseLevel;
  duration: string;
  totalDurationMinutes: number;
  lessons: Lesson[];
  instructor: Instructor;
  featured: boolean;
  enrolledCount: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  objectives: string[];
  whatYouWillLearn: string[];
  targetAudience: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  courseCount: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
  courseTitle: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
}

export interface PlatformStats {
  students: number;
  courses: number;
  lessons: number;
  instructors: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  joinedDate: string;
  bio: string;
}

export interface CourseProgress {
  courseId: string;
  completedLessonIds: string[];
  startedAt: string;
  lastAccessedAt: string;
  /** Последний открытый урок — для «продолжить с места» (US-05). */
  lastLessonId?: string;
}

export interface StudentProgress {
  enrolledCourseIds: string[];
  courses: Record<string, CourseProgress>;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  courseId: string;
  courseTitle: string;
  timestamp: string;
}

export interface Resource {
  id: string;
  title: string;
  type: "pdf" | "presentation";
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  url: string;
  fileSize: string;
}

export type SortOption = "popular" | "newest" | "rating" | "title";
