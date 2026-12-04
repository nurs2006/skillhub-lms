import "server-only";
import { query } from "./db";
import { readCourses } from "@/lib/db/store";
import { TOPIC_LESSON, type Topic } from "@/lib/question-router";
import type { AnswerSource } from "./assistant";

export interface QuestionRow {
  id: number;
  userId: number | null;
  userName?: string | null;
  isAnonymous: boolean;
  courseId: string;
  lessonId: string | null;
  text: string;
  label: Topic;
  source: "llm" | "rules";
  status: "suggested" | "open" | "answered";
  answer: string | null;
  aiAnswer: string | null;
  aiSources: AnswerSource[] | null;
  createdAt: string;
  answeredAt: string | null;
  suggestion: { courseSlug: string; lessonSlug: string; lessonTitle: string } | null;
}

const COLS = `q.id, q.user_id AS "userId", q.course_id AS "courseId", q.lesson_id AS "lessonId", q.text, q.label, q.source,
  q.status, q.answer, q.ai_answer AS "aiAnswer", q.ai_sources AS "aiSources", q.is_anonymous AS "isAnonymous",
  q.created_at AS "createdAt", q.answered_at AS "answeredAt"`;

export async function withSuggestions(rows: Omit<QuestionRow, "suggestion">[]): Promise<QuestionRow[]> {
  const courses = await readCourses();
  return rows.map((r) => {
    const course = courses.find((c) => c.id === r.courseId);
    const slug = TOPIC_LESSON[r.courseId]?.[r.label];
    const lesson = course?.lessons.find((l) => l.slug === slug);
    return {
      ...r,
      suggestion: course && lesson ? { courseSlug: course.slug, lessonSlug: lesson.slug, lessonTitle: lesson.title } : null,
    };
  });
}

export async function questionsOfUser(userId: number) {
  return withSuggestions(
    await query(`SELECT ${COLS} FROM questions q WHERE q.user_id = $1 ORDER BY q.created_at DESC LIMIT 50`, [userId])
  );
}

/**
 * Вопросы подопечных наставника (администратор видит все).
 * US-18 / угроза № 4: для анонимного вопроса наставнику не отдаются ни имя, ни user_id.
 * Администратор видит автора — для разбора жалоб (R-21).
 */
export async function questionsForMentor(mentorId: number, isAdmin: boolean) {
  const rows = await query(
    `SELECT q.id,
            CASE WHEN q.is_anonymous AND NOT $2::boolean THEN NULL ELSE q.user_id END AS "userId",
            CASE WHEN q.is_anonymous AND NOT $2::boolean THEN NULL ELSE u.name END AS "userName",
            q.course_id AS "courseId", q.lesson_id AS "lessonId", q.text, q.label, q.source, q.status, q.answer,
            q.ai_answer AS "aiAnswer", q.ai_sources AS "aiSources",
            q.is_anonymous AS "isAnonymous", q.created_at AS "createdAt", q.answered_at AS "answeredAt"
       FROM questions q JOIN users u ON u.id = q.user_id
      WHERE ($2::boolean OR u.mentor_id = $1)
      ORDER BY (q.status = 'open') DESC, q.created_at DESC LIMIT 200`,
    [mentorId, isAdmin]
  );
  return withSuggestions(rows as Omit<QuestionRow, "suggestion">[]);
}

/** Сводка для бизнес-метрики: доля вопросов, закрытых подсказкой без наставника. */
export async function questionStats(mentorId: number, isAdmin: boolean) {
  const rows = await query<{ status: string; n: string }>(
    `SELECT q.status, count(*) AS n FROM questions q JOIN users u ON u.id = q.user_id
      WHERE ($2::boolean OR u.mentor_id = $1) GROUP BY q.status`,
    [mentorId, isAdmin]
  );
  const by = Object.fromEntries(rows.map((r) => [r.status, Number(r.n)]));
  const total = (by.suggested ?? 0) + (by.open ?? 0) + (by.answered ?? 0);
  return { total, suggested: by.suggested ?? 0, open: by.open ?? 0, answered: by.answered ?? 0 };
}
