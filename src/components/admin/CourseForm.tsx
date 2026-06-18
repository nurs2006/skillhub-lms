"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Course } from "@/lib/types";
import type { CourseFormData } from "@/lib/types/admin";
import { categories } from "@/data/categories";
import { Button } from "@/components/ui/Button";
import { slugify } from "@/lib/utils/slugify";
import { useTranslations } from "next-intl";

const gradients = [
  "from-brand-600 via-brand-500 to-emerald-400",
  "from-blue-600 via-blue-500 to-cyan-400",
  "from-purple-600 via-purple-500 to-pink-400",
  "from-orange-600 via-orange-500 to-yellow-400",
  "from-slate-700 via-slate-600 to-slate-500",
];

interface CourseFormProps {
  course?: Course;
  mode: "create" | "edit";
}

function courseToForm(course: Course): CourseFormData {
  return {
    title: course.title,
    slug: course.slug,
    description: course.description,
    shortDescription: course.shortDescription,
    categoryId: course.categoryId,
    level: course.level,
    coverGradient: course.coverGradient,
    featured: course.featured,
    tags: course.tags.join(", "),
    objectives: course.objectives.join("\n"),
    whatYouWillLearn: course.whatYouWillLearn.join("\n"),
    targetAudience: course.targetAudience.join("\n"),
    instructorName: course.instructor.name,
    instructorTitle: course.instructor.title,
    instructorBio: course.instructor.bio,
  };
}

const defaultForm: CourseFormData = {
  title: "",
  slug: "",
  description: "",
  shortDescription: "",
  categoryId: "business",
  level: "beginner",
  coverGradient: gradients[0],
  featured: false,
  tags: "",
  objectives: "",
  whatYouWillLearn: "",
  targetAudience: "",
  instructorName: "",
  instructorTitle: "",
  instructorBio: "",
};

export function CourseForm({ course, mode }: CourseFormProps) {
  const router = useRouter();
  const t = useTranslations("admin.form");
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tCategories = useTranslations("categories");
  const [form, setForm] = useState<CourseFormData>(
    course ? courseToForm(course) : defaultForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof CourseFormData, value: string | boolean) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "title" && mode === "create") {
        next.slug = slugify(value as string);
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const url =
        mode === "create" ? "/api/admin/courses" : `/api/admin/courses/${course!.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");

      router.push(`/admin/courses/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">{t("courseTitle")} *</label>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">{t("slug")}</label>
            <input
              className={inputClass}
              value={form.slug}
              onChange={(e) => update("slug", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">{t("shortDescription")}</label>
            <input
              className={inputClass}
              value={form.shortDescription}
              onChange={(e) => update("shortDescription", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">{t("fullDescription")} *</label>
            <textarea
              className={inputClass}
              rows={4}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">{t("category")}</label>
              <select
                className={inputClass}
                value={form.categoryId}
                onChange={(e) => update("categoryId", e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tCategories(`${c.id}.name`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t("level")}</label>
              <select
                className={inputClass}
                value={form.level}
                onChange={(e) => update("level", e.target.value)}
              >
                <option value="beginner">{tCommon("beginner")}</option>
                <option value="intermediate">{tCommon("intermediate")}</option>
                <option value="advanced">{tCommon("advanced")}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">{t("coverGradient")}</label>
            <div className="flex flex-wrap gap-2">
              {gradients.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => update("coverGradient", g)}
                  className={`h-10 w-16 rounded-lg bg-gradient-to-r ${g} ${
                    form.coverGradient === g ? "ring-2 ring-brand-500 ring-offset-2" : ""
                  }`}
                />
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => update("featured", e.target.checked)}
              className="h-4 w-4 accent-brand-600"
            />
            <span className="text-sm font-medium">{t("featuredCourse")}</span>
          </label>

          <div>
            <label className="mb-1 block text-sm font-medium">{t("tags")}</label>
            <input
              className={inputClass}
              value={form.tags}
              onChange={(e) => update("tags", e.target.value)}
              placeholder="Excel, Data Analysis"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium">{t("objectives")}</label>
          <textarea
            className={inputClass}
            rows={4}
            value={form.objectives}
            onChange={(e) => update("objectives", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">{t("whatYouLearn")}</label>
          <textarea
            className={inputClass}
            rows={4}
            value={form.whatYouWillLearn}
            onChange={(e) => update("whatYouWillLearn", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">{t("targetAudience")}</label>
          <textarea
            className={inputClass}
            rows={4}
            value={form.targetAudience}
            onChange={(e) => update("targetAudience", e.target.value)}
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
        <h3 className="mb-4 font-semibold">{t("instructor")}</h3>
        <div className="grid gap-4 lg:grid-cols-3">
          <input
            className={inputClass}
            placeholder={t("instructorName")}
            value={form.instructorName}
            onChange={(e) => update("instructorName", e.target.value)}
          />
          <input
            className={inputClass}
            placeholder={t("instructorTitle")}
            value={form.instructorTitle}
            onChange={(e) => update("instructorTitle", e.target.value)}
          />
          <input
            className={inputClass}
            placeholder={t("instructorBio")}
            value={form.instructorBio}
            onChange={(e) => update("instructorBio", e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving
            ? tAdmin("saving")
            : mode === "create"
              ? tAdmin("createCourse")
              : tAdmin("saveChanges")}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {tCommon("cancel")}
        </Button>
      </div>
    </form>
  );
}
