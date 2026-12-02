// Чистые функции панели наставника — покрыты модульными тестами (tests/unit).

export const STUCK_DAYS = 7; // US-09

export interface MenteeCourseRow {
  courseId: string;
  courseTitle: string;
  totalLessons: number;
  completedLessons: number;
  percent: number;
  incompleteLessonTitles: string[];
  lastAccessedAt: string | null;
}

export interface MenteeRow {
  id: number;
  name: string;
  email: string;
  mentorId: number | null;
  lastActiveAt: string | null;
  stuck: boolean;
  courses: MenteeCourseRow[];
  overallPercent: number;
}

export function percent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.min(completed, total) / total) * 100);
}

/** «Застрял»: есть незавершённый назначенный курс и нет активности STUCK_DAYS дней. */
export function isStuck(
  lastActiveAt: string | null,
  courses: Pick<MenteeCourseRow, "percent">[],
  now: Date = new Date()
): boolean {
  const hasUnfinished = courses.some((c) => c.percent < 100);
  if (!hasUnfinished) return false;
  if (!lastActiveAt) return true;
  const days = (now.getTime() - new Date(lastActiveAt).getTime()) / 86_400_000;
  return days >= STUCK_DAYS;
}

function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  // Защита от CSV-инъекции формул при открытии в Excel.
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return /[",;\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** US-10: экспорт тех же данных, что на панели. */
export function menteesToCsv(rows: MenteeRow[]): string {
  const header = [
    "employee",
    "email",
    "course",
    "completed_lessons",
    "total_lessons",
    "percent",
    "last_activity",
    "stuck",
  ];
  const lines = [header.join(",")];
  for (const row of rows) {
    const courses = row.courses.length
      ? row.courses
      : [{ courseTitle: "", completedLessons: 0, totalLessons: 0, percent: 0 } as MenteeCourseRow];
    for (const c of courses) {
      lines.push(
        [
          row.name,
          row.email,
          c.courseTitle,
          c.completedLessons,
          c.totalLessons,
          c.percent,
          row.lastActiveAt ?? "",
          row.stuck ? "yes" : "no",
        ]
          .map(csvCell)
          .join(",")
      );
    }
  }
  // BOM — чтобы Excel корректно открыл кириллицу и казахские буквы.
  return "﻿" + lines.join("\r\n") + "\r\n";
}
