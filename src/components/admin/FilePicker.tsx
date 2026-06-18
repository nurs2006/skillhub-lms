"use client";

import { useEffect, useState } from "react";
import type { UploadedFile } from "@/lib/types/admin";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FileVideo, FileText, Presentation, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useTranslations } from "next-intl";

interface FilePickerProps {
  type: "video" | "pdf" | "presentation";
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  multiple?: boolean;
  label: string;
}

const icons = {
  video: FileVideo,
  pdf: FileText,
  presentation: Presentation,
};

const emptyMessageKeys = {
  video: "noVideoFiles",
  pdf: "noPdfFiles",
  presentation: "noPresentationFiles",
} as const;

export function FilePicker({
  type,
  selectedIds,
  onChange,
  multiple = false,
  label,
}: FilePickerProps) {
  const t = useTranslations("admin.form");
  const tAdmin = useTranslations("admin");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const Icon = icons[type];

  useEffect(() => {
    fetch(`/api/uploads?type=${type}`)
      .then((r) => r.json())
      .then(setFiles)
      .finally(() => setLoading(false));
  }, [type]);

  const toggle = (id: string) => {
    if (multiple) {
      onChange(
        selectedIds.includes(id)
          ? selectedIds.filter((i) => i !== id)
          : [...selectedIds, id]
      );
    } else {
      onChange(selectedIds.includes(id) ? [] : [id]);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">{tAdmin("loadingFiles")}</p>;
  }

  if (files.length === 0) {
    return <p className="text-sm text-slate-500">{t(emptyMessageKeys[type])}</p>;
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div className="space-y-2">
        {files.map((file) => {
          const selected = selectedIds.includes(file.id);
          return (
            <Card
              key={file.id}
              className={cn(
                "flex cursor-pointer items-center gap-3 p-3 transition-colors",
                selected && "border-brand-500 bg-brand-50 dark:bg-brand-900/20"
              )}
              onClick={() => toggle(file.id)}
            >
              <Icon className="h-5 w-5 shrink-0 text-slate-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.originalName}</p>
                <p className="text-xs text-slate-500">{file.fileSize}</p>
              </div>
              <input
                type={multiple ? "checkbox" : "radio"}
                checked={selected}
                onChange={() => toggle(file.id)}
                className="h-4 w-4 accent-brand-600"
                onClick={(e) => e.stopPropagation()}
              />
            </Card>
          );
        })}
      </div>
    </div>
  );
}

interface UploadsListProps {
  onRefresh?: () => void;
}

export function UploadsList({ onRefresh }: UploadsListProps) {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const url = filter === "all" ? "/api/uploads" : `/api/uploads?type=${filter}`;
    fetch(url)
      .then((r) => r.json())
      .then(setFiles)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const handleDelete = async (id: string) => {
    if (!confirm(t("deleteConfirm"))) return;
    await fetch(`/api/uploads?id=${id}`, { method: "DELETE" });
    load();
    onRefresh?.();
  };

  const typeIcon = (type: string) => {
    if (type === "video") return FileVideo;
    if (type === "pdf") return FileText;
    return Presentation;
  };

  const filterLabels: Record<string, string> = {
    all: tCommon("all"),
    video: t("videos"),
    pdf: t("pdfs"),
    presentation: t("presentations"),
  };

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {["all", "video", "pdf", "presentation"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              filter === f
                ? "bg-brand-600 text-white"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
            )}
          >
            {filterLabels[f]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-500">{t("loadingFiles")}</p>
      ) : files.length === 0 ? (
        <p className="text-slate-500">{t("noFiles")}</p>
      ) : (
        <div className="space-y-2">
          {files.map((file) => {
            const Icon = typeIcon(file.type);
            return (
              <Card key={file.id} className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                  <Icon className="h-5 w-5 text-slate-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{file.originalName}</p>
                  <p className="text-sm text-slate-500">
                    {file.type} &middot; {file.fileSize} &middot;{" "}
                    {new Date(file.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
                {file.type === "video" && (
                  <video src={file.url} className="h-12 w-20 rounded object-cover" muted />
                )}
                <a href={file.url} download className="text-sm text-brand-600 hover:underline">
                  {tCommon("preview")}
                </a>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(file.id)}
                  className="text-red-500 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
