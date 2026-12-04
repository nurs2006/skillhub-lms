import "server-only";
import fs from "node:fs";
import path from "node:path";
import { Bm25, buildAnswerPrompt, isOrgQuestion, parseAnswer, type Hit, type KnowledgeDoc } from "@/lib/assistant";
import { query } from "./db";

export interface AnswerSource {
  n: number;
  kind: KnowledgeDoc["kind"];
  title: string;
  courseSlug?: string;
  lessonSlug?: string;
  faqId?: number;
}

export interface AssistantAnswer {
  answer: string | null; // null — в материалах ответа нет или модель недоступна
  sources: AnswerSource[]; // найденные фрагменты (их видно и без модели)
  source: "llm" | "search";
}

/** Порог релевантности: ниже — считаем, что в материалах про это ничего нет (подобран на evals/answer-qa.jsonl). */
export const MIN_SCORE = Number(process.env.AI_MIN_SCORE ?? 3);

let lessonDocs: KnowledgeDoc[] | null = null;

function loadLessonDocs(): KnowledgeDoc[] {
  if (lessonDocs) return lessonDocs;
  const file = path.join(process.cwd(), "data", "knowledge.json");
  const raw = fs.existsSync(file)
    ? (JSON.parse(fs.readFileSync(file, "utf-8")) as {
        id: string; kind: "notes" | "pdf" | "slides"; text: string; lessonTitle: string; courseSlug: string;
        lessonSlug: string; lessonId: string;
      }[])
    : [];
  lessonDocs = raw.map((r) => ({
    id: r.id, kind: r.kind, text: r.text, title: r.lessonTitle, courseSlug: r.courseSlug, lessonSlug: r.lessonSlug, lessonId: r.lessonId,
  }));
  return lessonDocs;
}

async function faqDocs(): Promise<KnowledgeDoc[]> {
  try {
    const rows = await query<{ id: number; question: string; answer: string }>("SELECT id, question, answer FROM faq");
    return rows.map((r) => ({ id: `faq:${r.id}`, kind: "faq", title: r.question, text: r.answer, faqId: r.id }));
  } catch {
    return []; // FAQ недоступен — отвечаем по урокам
  }
}

export async function retrieve(question: string, k = 4): Promise<Hit[]> {
  const index = new Bm25([...loadLessonDocs(), ...(await faqDocs())]);
  return index.search(question, k).filter((h) => h.score >= MIN_SCORE);
}

const toSource = (h: Hit, i: number): AnswerSource => ({
  n: i + 1, kind: h.doc.kind, title: h.doc.title, courseSlug: h.doc.courseSlug, lessonSlug: h.doc.lessonSlug, faqId: h.doc.faqId,
});

/**
 * Ответ по материалам курса. Модель — локальная (OLLAMA_URL), данные не уходят во внешние API.
 * Без модели, по тайм-ауту или при невалидном ответе возвращаются только найденные источники — вопрос не теряется.
 */
export async function answerQuestion(question: string, audience: "learner" | "mentor" = "learner"): Promise<AssistantAnswer> {
  if (isOrgQuestion(question)) return { answer: null, sources: [], source: "search" }; // только наставник
  const hits = await retrieve(question);
  const sources = hits.map(toSource);
  const url = process.env.OLLAMA_URL;
  if (!url || !hits.length) return { answer: null, sources, source: "search" };
  try {
    const res = await fetch(url.replace(/\/$/, "") + "/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL ?? "qwen2.5:7b",
        prompt: buildAnswerPrompt(question, hits, audience),
        stream: false,
        options: { temperature: 0, num_predict: 350 },
      }),
      signal: AbortSignal.timeout(Number(process.env.AI_ANSWER_TIMEOUT_MS ?? 30000)),
    });
    if (res.ok) {
      const data = (await res.json()) as { response?: string };
      const parsed = parseAnswer(data.response ?? "", hits.length);
      if (parsed) {
        // Показываем только те источники, на которые модель действительно сослалась.
        return { answer: parsed.text, sources: sources.filter((s) => parsed.cited.includes(s.n)), source: "llm" };
      }
    }
  } catch (error) {
    console.warn("AI answer unavailable, returning sources only:", (error as Error).message);
  }
  return { answer: null, sources, source: "search" };
}
