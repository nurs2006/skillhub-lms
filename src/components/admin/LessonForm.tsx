"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lesson } from "@/lib/types";
import type { LessonFormData, UploadedFile } from "@/lib/types/admin";
import { Button } from "@/components/ui/Button";
import { FilePicker } from "@/components/admin/FilePicker";
import { slugify } from "@/lib/utils/slugify";
import { useTranslations } from "next-intl";

interface LessonFormProps {
  courseId: string;
  lesson?: Lesson;
  nextOrder: number;
  mode: "create" | "edit";
}

const defaultForm = (order: number): LessonFormData => ({
  title: "",
  slug: "",
  description: "",
  duration: 30,
  notes: "",
  order,
  pdfFileIds: [],
  presentationFileIds: [],
});

export function LessonForm({ courseId, lesson, nextOrder, mode }: LessonFormProps) {
  const router = useRouter();
  const t = useTranslations("admin.form");
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [form, setForm] = useState<LessonFormData>(defaultForm(nextOrder));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(mode === "create");

  useEffect(() => {
    if (mode !== "edit" || !lesson) {
      setReady(true);
      return;
    }

    fetch("/api/uploads")
      .then((r) => r.json())
      .then((uploads: UploadedFile[]) => {
        const videoMat = lesson.materials.find((m) => m.type === "video");
        const videoFile = videoMat
          ? uploads.find((u) => u.url === videoMat.url)
          : undefined;

        setForm({
          title: lesson.title,
          slug: lesson.slug,
          description: lesson.description,
          duration: lesson.duration,
          notes: lesson.notes,
          order: lesson.order,
          videoFileId: videoFile?.id,
          pdfFileIds: lesson.materials
            .filter((m) => m.type === "pdf")
            .map((m) => uploads.find((u) => u.url === m.url)?.id)
            .filter((id): id is string => !!id),
          presentationFileIds: lesson.materials
            .filter((m) => m.type === "presentation")
            .map((m) => uploads.find((u) => u.url === m.url)?.id)
            .filter((id): id is string => !!id),
        });
        setReady(true);
      });
  }, [lesson, mode]);

  const update = (field: keyof LessonFormData, value: string | number | string[]) => {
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
        mode === "create"
          ? `/api/admin/courses/${courseId}/lessons`
          : `/api/admin/courses/${courseId}/lessons/${lesson!.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");

      router.push(`/admin/courses/${courseId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900";

  if (!ready) {
    return <p className="text-slate-500">{tAdmin("loadingLesson")}</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">{t("lessonTitle")} *</label>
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
            <textarea
              className={inputClass}
              rows={3}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">{t("duration")}</label>
              <input
                type="number"
                className={inputClass}
                value={form.duration}
                onChange={(e) => update("duration", parseInt(e.target.value) || 30)}
                min={1}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t("order")}</label>
              <input
                type="number"
                className={inputClass}
                value={form.order}
                onChange={(e) => update("order", parseInt(e.target.value) || 1)}
                min={1}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">{t("lessonNotes")}</label>
            <textarea
              className={inputClass}
              rows={4}
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-6">
          <FilePicker
            type="video"
            label={t("videoFile")}
            selectedIds={form.videoFileId ? [form.videoFileId] : []}
            onChange={(ids) =>
              setForm((prev) => ({ ...prev, videoFileId: ids[0] }))
            }
          />
          <FilePicker
            type="pdf"
            label={t("pdfMaterials")}
            multiple
            selectedIds={form.pdfFileIds}
            onChange={(ids) => update("pdfFileIds", ids)}
          />
          <FilePicker
            type="presentation"
            label={t("presentationFiles")}
            multiple
            selectedIds={form.presentationFileIds}
            onChange={(ids) => update("presentationFileIds", ids)}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving
            ? tAdmin("saving")
            : mode === "create"
              ? tAdmin("addLesson")
              : tAdmin("saveChanges")}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {tCommon("cancel")}
        </Button>
      </div>
    </form>
  );
}
