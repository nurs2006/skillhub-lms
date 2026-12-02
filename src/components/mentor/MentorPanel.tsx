"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, Download, UserPlus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Course } from "@/lib/types";
import type { MenteeRow } from "@/lib/mentor-utils";
import { STUCK_DAYS } from "@/lib/mentor-utils";
import { MentorQuestions } from "@/components/mentor/MentorQuestions";
import { Unassigned } from "@/components/mentor/Unassigned";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200/70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

function formatDate(value: string | null, never: string) {
  if (!value) return never;
  return new Date(value).toLocaleDateString(undefined, { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** US-07…US-10: панель наставника — подопечные, процент, «застрял», назначение курса, экспорт CSV. */
export function MentorPanel() {
  const t = useTranslations("mentor");
  const [mentees, setMentees] = useState<MenteeRow[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number[]>([]);
  const [courseId, setCourseId] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", locale: "kz" });

  const load = useCallback(async () => {
    setLoading(true);
    const [m, c] = await Promise.all([
      fetch("/api/mentor/mentees", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { mentees: [] })),
      fetch("/api/courses").then((r) => (r.ok ? r.json() : [])),
    ]);
    setMentees(m.mentees ?? []);
    setCourses(Array.isArray(c) ? c : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const stuckCount = useMemo(() => mentees.filter((m) => m.stuck).length, [mentees]);

  const toggle = (id: number) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const assign = async () => {
    if (!courseId || selected.length === 0) return;
    const res = await fetch("/api/mentor/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userIds: selected, courseId }),
    });
    setMessage(res.ok ? { kind: "ok", text: t("assigned") } : { kind: "error", text: t("assignError") });
    if (res.ok) {
      setSelected([]);
      await load();
    }
  };

  const createEmployee = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await fetch("/api/mentor/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setForm({ name: "", email: "", password: "", locale: "kz" });
      setMessage({ kind: "ok", text: t("userCreated") });
      await load();
    } else {
      const key = ["email_taken", "password_too_short", "invalid_name_or_email"].includes(data.error)
        ? `errors.${data.error}`
        : "errors.generic";
      setMessage({ kind: "error", text: t(key) });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">{t("title")}</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">{t("subtitle")}</p>
        </div>
        <a href="/api/mentor/export">
          <Button variant="outline">
            <Download className="h-4 w-4" />
            {t("exportCsv")}
          </Button>
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("menteesCount")}</p>
          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{mentees.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("avgProgress")}</p>
          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
            {mentees.length ? Math.round(mentees.reduce((s, m) => s + m.overallPercent, 0) / mentees.length) : 0}%
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("stuckCount", { days: STUCK_DAYS })}</p>
          <p className="mt-1 text-3xl font-bold text-amber-600 dark:text-amber-400">{stuckCount}</p>
        </Card>
      </div>

      {message ? (
        <div
          role="status"
          className={
            message.kind === "ok"
              ? "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-950/20 dark:text-emerald-200"
              : "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-950/20 dark:text-red-200"
          }
        >
          {message.text}
        </div>
      ) : null}

      <Card className="p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            aria-label={t("chooseCourse")}
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className={`${inputClass} sm:max-w-xs`}
          >
            <option value="">{t("chooseCourse")}</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <Button onClick={assign} disabled={!courseId || selected.length === 0}>
            {t("assignButton", { count: selected.length })}
          </Button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">{t("loading")}</p>
        ) : mentees.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t("empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="w-8 py-2" />
                  <th className="py-2 pr-4 font-medium">{t("colEmployee")}</th>
                  <th className="py-2 pr-4 font-medium">{t("colProgress")}</th>
                  <th className="py-2 pr-4 font-medium">{t("colCourses")}</th>
                  <th className="py-2 pr-4 font-medium">{t("colLastActivity")}</th>
                </tr>
              </thead>
              <tbody>
                {mentees.map((m) => (
                  <tr
                    key={m.id}
                    data-stuck={m.stuck ? "true" : "false"}
                    className={`border-b border-slate-100 align-top dark:border-slate-800 ${
                      m.stuck ? "bg-amber-50 dark:bg-amber-950/20" : ""
                    }`}
                  >
                    <td className="py-3">
                      <input
                        type="checkbox"
                        aria-label={m.name}
                        checked={selected.includes(m.id)}
                        onChange={() => toggle(m.id)}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900 dark:text-white">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.email}</div>
                      {m.stuck ? (
                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                          <AlertTriangle className="h-3 w-3" />
                          {t("stuck", { days: STUCK_DAYS })}
                        </span>
                      ) : null}
                    </td>
                    <td className="w-40 py-3 pr-4">
                      <div className="mb-1 font-semibold text-slate-900 dark:text-white">{m.overallPercent}%</div>
                      <ProgressBar value={m.overallPercent} />
                    </td>
                    <td className="py-3 pr-4">
                      {m.courses.length === 0 ? (
                        <span className="text-slate-400">{t("noCourses")}</span>
                      ) : (
                        <ul className="space-y-1">
                          {m.courses.map((c) => (
                            <li key={c.courseId}>
                              <span className="text-slate-800 dark:text-slate-200">{c.courseTitle}</span>{" "}
                              <span className="text-slate-500">
                                {c.completedLessons}/{c.totalLessons} ({c.percent}%)
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {m.courses.some((c) => c.incompleteLessonTitles.length) ? (
                        <button
                          type="button"
                          onClick={() => setExpanded(expanded === m.id ? null : m.id)}
                          className="mt-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                        >
                          {expanded === m.id ? t("hideIncomplete") : t("showIncomplete")}
                        </button>
                      ) : null}
                      {expanded === m.id ? (
                        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-slate-600 dark:text-slate-400">
                          {m.courses.flatMap((c) =>
                            c.incompleteLessonTitles.map((title) => <li key={c.courseId + title}>{title}</li>)
                          )}
                        </ul>
                      ) : null}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">
                      {formatDate(m.lastActiveAt, t("never"))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <MentorQuestions />

      <Unassigned onTaken={load} />

      <Card className="p-4 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
          <UserPlus className="h-5 w-5" />
          {t("newEmployee")}
        </h2>
        <form onSubmit={createEmployee} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            required
            placeholder={t("name")}
            aria-label={t("name")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
          <input
            required
            type="email"
            placeholder="email@company.kz"
            aria-label="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass}
          />
          <input
            required
            type="password"
            minLength={8}
            placeholder={t("tempPassword")}
            aria-label={t("tempPassword")}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className={inputClass}
          />
          <select
            aria-label={t("language")}
            value={form.locale}
            onChange={(e) => setForm({ ...form, locale: e.target.value })}
            className={inputClass}
          >
            <option value="kz">Қазақша</option>
            <option value="ru">Русский</option>
          </select>
          <Button type="submit">{t("create")}</Button>
        </form>
      </Card>
    </div>
  );
}
