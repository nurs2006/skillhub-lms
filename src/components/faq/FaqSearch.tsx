"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AskQuestion } from "@/components/questions/AskQuestion";
import { useSession } from "@/context/SessionContext";

interface Item {
  id: number;
  question: string;
  answer: string;
  lang: "kz" | "ru";
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

/** US-19: FAQ с поиском. Ничего не найдено → сразу форма вопроса наставнику. */
export function FaqSearch() {
  const t = useTranslations("faq");
  const { user } = useSession();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [form, setForm] = useState({ question: "", answer: "", lang: "ru" });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const search = async (value: string) => {
    const res = await fetch(`/api/faq?q=${encodeURIComponent(value)}`, { cache: "no-store" });
    if (res.ok) setItems((await res.json()).items);
  };

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void search(q), 250);
    return () => clearTimeout(timer.current);
  }, [q]);

  const add = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await fetch("/api/faq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ question: "", answer: "", lang: form.lang });
      await search(q);
    }
  };

  const canEdit = user?.role === "mentor" || user?.role === "admin";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          <BookOpen className="h-7 w-7 text-brand-600" />
          {t("title")}
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">{t("subtitle")}</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("placeholder")}
          aria-label={t("placeholder")}
          className={`${inputClass} pl-9`}
          data-testid="faq-search"
        />
      </div>

      {items === null ? null : items.length === 0 ? (
        <div className="space-y-4" data-testid="faq-empty">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t("notFound")}</p>
          <AskQuestion courseId="course-excel" />
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} data-testid="faq-item">
              <Card className="p-4">
                <button
                  type="button"
                  onClick={() => setOpen(open === item.id ? null : item.id)}
                  className="w-full text-left font-medium text-slate-900 dark:text-white"
                >
                  {item.question}
                </button>
                {open === item.id || q.trim() ? (
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">{item.answer}</p>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      )}

      {canEdit ? (
        <Card className="p-4 sm:p-6">
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">{t("addTitle")}</h2>
          <form onSubmit={add} className="space-y-3">
            <input required minLength={3} placeholder={t("question")} aria-label={t("question")} value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })} className={inputClass} />
            <textarea required minLength={3} rows={3} placeholder={t("answer")} aria-label={t("answer")} value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })} className={inputClass} />
            <div className="flex gap-3">
              <select aria-label={t("language")} value={form.lang} onChange={(e) => setForm({ ...form, lang: e.target.value })} className={`${inputClass} max-w-40`}>
                <option value="kz">Қазақша</option>
                <option value="ru">Русский</option>
              </select>
              <Button type="submit">{t("add")}</Button>
            </div>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
