"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import {
  FileVideo,
  FileText,
  Presentation,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { UploadFileType } from "@/lib/utils/file-validation";
import { validateFile } from "@/lib/utils/file-validation";
import type { UploadedFile } from "@/lib/types/admin";
import { useTranslations } from "next-intl";

interface FileUploadProps {
  type: UploadFileType;
  onUploadComplete?: (file: UploadedFile) => void;
  className?: string;
}

const typeIcons = {
  video: FileVideo,
  pdf: FileText,
  presentation: Presentation,
};

const typeAccept = {
  video: ".mp4,video/mp4",
  pdf: ".pdf,application/pdf",
  presentation:
    ".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const typeStyles = {
  video: {
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-900/20",
  },
  pdf: {
    color: "text-red-500",
    bg: "bg-red-50 dark:bg-red-900/20",
  },
  presentation: {
    color: "text-purple-500",
    bg: "bg-purple-50 dark:bg-purple-900/20",
  },
};

const uploadLabelKeys = {
  video: "uploadVideo",
  pdf: "uploadPdf",
  presentation: "uploadPresentation",
} as const;

export function FileUpload({ type, onUploadComplete, className }: FileUploadProps) {
  const t = useTranslations("admin");
  const Icon = typeIcons[type];
  const inputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<UploadedFile | null>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      const validation = validateFile(file, type);
      if (!validation.valid) {
        setError(validation.error ?? "Invalid file");
        return;
      }

      setUploading(true);
      setProgress(0);
      setError(null);
      setSuccess(null);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);

      try {
        const progressInterval = setInterval(() => {
          setProgress((p) => Math.min(p + 10, 90));
        }, 200);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        clearInterval(progressInterval);
        setProgress(100);

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");

        setSuccess(data);
        onUploadComplete?.(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [type, onUploadComplete]
  );

  const handleFiles = (files: FileList | null) => {
    if (files?.[0]) uploadFile(files[0]);
  };

  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const styles = typeStyles[type];

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          "cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors",
          dragging
            ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20"
            : "border-slate-200 hover:border-brand-400 dark:border-slate-700",
          uploading && "pointer-events-none opacity-60"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={typeAccept[type]}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading}
        />
        <div
          className={cn(
            "mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full",
            styles.bg
          )}
        >
          <Icon className={cn("h-7 w-7", styles.color)} />
        </div>
        <p className="mb-1 font-medium text-slate-900 dark:text-white">
          {dragging ? t("dropHere") : t(uploadLabelKeys[type])}
        </p>
        <p className="text-sm text-slate-500">{t("dragDrop")}</p>
      </div>

      {uploading && (
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-slate-600">{t("uploading")}</span>
            <span className="font-medium text-brand-600">{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-brand-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
          <button type="button" onClick={() => setError(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-900/20">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-medium">{t("uploadSuccess")}</span>
          </div>
          <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-300">
            {success.originalName} ({success.fileSize})
          </p>
          {type === "video" && (
            <video
              src={success.url}
              controls
              className="mt-3 w-full rounded-lg"
              preload="metadata"
            />
          )}
        </div>
      )}
    </div>
  );
}
