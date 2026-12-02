"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { MessageCircleQuestion } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface Q {
  id: number;
  userName: string | null;
  isAnonymous: boolean;
  text: string;
  label: string;
  source: "llm" | "rules";
  status: "suggested" | "open" | "answered";
  answer: string | null;
  createdAt: string;
  suggestion: { courseSlug: string; lessonSlug: string; lessonTitle: string } | null;
}

export function MentorQuestions() {
  const t = useTranslations("mentor");
  const tRoot = useTranslations();
  const lessonTitle = (s: NonNullable<Q["suggestion"]>) => {
    const key = `courseContent.${s.courseSlug}.lessons.${s.lessonSlug}.title`;
    return tRoot.has(key) ? tRoot(key) : s.lessonTitle;
  };
  const [items, setItems] = useState<Q[]>([]);
  const [stats, setStats] = useState({ total: 0, suggested: 0, open: 0, answered: 0 });
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    const res = await fetch("/api/mentor/questions", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setItems(data.questions);
    setStats(data.stats);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const answer = async (id: number) => {
    const text = drafts[id]?.trim();
    if (!text) return;
    const res = await fetch(`/api/mentor/questions/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: text }),
    });
    if (res.ok) {
      setDrafts((d) => ({ ...d, [id]: "" }));
      await load();
    }
  };

  const selfServe = stats.total ? Math.round((stats.suggested / stats.total) * 100) : 0;

  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
          <MessageCircleQuestion className="h-5 w-5" />
          {t("questionsTitle")}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="self-serve">
          {t("questionsStats", { total: stats.total, open: stats.open, selfServe })}
        </p>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{t("questionsEmpty")}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((q) => (
            <li
              key={q.id}
              className={`rounded-lg border p-3 text-sm ${
                q.status === "open" ? "border-amber-200 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-950/20" : "border-slate-100 dark:border-slate-800"
              }`}
            >
              <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                <span>{q.userName ?? t("anonymousAuthor")}{q.isAnonymous && q.userName ? ` (${t("anonymousAuthor")})` : ""} · {new Date(q.createdAt).toLocaleString()}</span>
                <span>
                  {t(`status.${q.status}`)} · {q.source === "llm" ? "AI" : t("rules")}
                  {q.suggestion && q.status !== "open" ? ` → ${lessonTitle(q.suggestion)}` : ""}
                </span>
              </div>
              <p className="mt-1 font-medium text-slate-900 dark:text-white">{q.text}</p>
              {q.status === "answered" ? (
                <p className="mt-1 text-slate-700 dark:text-slate-300">{q.answer}</p>
              ) : q.status === "open" ? (
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={drafts[q.id] ?? ""}
                    onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
                    placeholder={t("answerPlaceholder")}
                    aria-label={t("answerPlaceholder")}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  <Button size="sm" onClick={() => answer(q.id)}>{t("answer")}</Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
