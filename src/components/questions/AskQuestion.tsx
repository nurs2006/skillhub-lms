"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { MessageCircleQuestion, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/context/SessionContext";

interface Question {
  id: number;
  text: string;
  status: "suggested" | "open" | "answered";
  answer: string | null;
  source: "llm" | "rules";
  suggestion: { courseSlug: string; lessonSlug: string; lessonTitle: string } | null;
}

/** ЛЗ 12: «Задать вопрос» — ИИ предлагает урок или передаёт вопрос наставнику. */
export function AskQuestion({ courseId, lessonId }: { courseId: string; lessonId?: string }) {
  const t = useTranslations("ask");
  const tRoot = useTranslations();
  // Название урока берём из переводов (kk/ru), а не из файла курса — там заголовки могут расходиться с локализацией.
  const lessonTitle = (s: NonNullable<Question["suggestion"]>) => {
    const key = `courseContent.${s.courseSlug}.lessons.${s.lessonSlug}.title`;
    return tRoot.has(key) ? tRoot(key) : s.lessonTitle;
  };
  const { user } = useSession();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/questions", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { questions: [] }))
      .then((d) => setQuestions(d.questions.slice(0, 5)));
  }, [user]);

  if (!user) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (text.trim().length < 3) return;
    setBusy(true);
    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, lessonId, text, anonymous }),
    });
    if (res.ok) {
      const { question } = await res.json();
      setQuestions((prev) => [question, ...prev].slice(0, 5));
      setText("");
    }
    setBusy(false);
  };

  const escalate = async (id: number) => {
    const res = await fetch(`/api/questions/${id}/escalate`, { method: "POST" });
    if (res.ok) setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, status: "open" } : q)));
  };

  return (
    <Card className="p-6">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <MessageCircleQuestion className="h-5 w-5 text-brand-600" />
        {t("title")}
      </h2>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{t("subtitle")}</p>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          placeholder={t("placeholder")}
          aria-label={t("title")}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <Button type="submit" disabled={busy || text.trim().length < 3}>
          {busy ? t("sending") : t("send")}
        </Button>
      </form>
      <label className="mt-2 inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
        <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
        {t("anonymous")}
      </label>

      {questions.length > 0 ? (
        <ul className="mt-5 space-y-3">
          {questions.map((q) => (
            <li key={q.id} data-testid="question" className="rounded-lg border border-slate-100 p-3 text-sm dark:border-slate-800">
              <p className="font-medium text-slate-900 dark:text-white">{q.text}</p>
              {q.status === "suggested" && q.suggestion ? (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Sparkles className="h-4 w-4 text-brand-600" />
                  <span>{t("suggested")}</span>
                  <Link
                    href={`/courses/${q.suggestion.courseSlug}/lessons/${q.suggestion.lessonSlug}`}
                    className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                  >
                    {lessonTitle(q.suggestion)}
                  </Link>
                  <button type="button" onClick={() => escalate(q.id)} className="text-xs text-slate-500 underline">
                    {t("notHelpful")}
                  </button>
                </div>
              ) : q.status === "open" ? (
                <p className="mt-2 text-amber-700 dark:text-amber-300">{t("sentToMentor")}</p>
              ) : (
                <p className="mt-2 text-slate-700 dark:text-slate-300">
                  <span className="font-medium">{t("mentorAnswer")}: </span>
                  {q.answer}
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">{t("disclosure")}</p>
    </Card>
  );
}
