export type UploadFileType = "video" | "pdf" | "presentation";

const ALLOWED_TYPES: Record<
  UploadFileType,
  { mimeTypes: string[]; extensions: string[]; maxSize: number }
> = {
  video: {
    mimeTypes: ["video/mp4"],
    extensions: [".mp4"],
    maxSize: 500 * 1024 * 1024,
  },
  pdf: {
    mimeTypes: ["application/pdf"],
    extensions: [".pdf"],
    maxSize: 50 * 1024 * 1024,
  },
  presentation: {
    mimeTypes: [
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/vnd.ms-powerpoint",
    ],
    extensions: [".pptx", ".ppt"],
    maxSize: 100 * 1024 * 1024,
  },
};

export function validateFile(
  file: File,
  type: UploadFileType
): { valid: boolean; error?: string } {
  const rules = ALLOWED_TYPES[type];
  const ext = "." + file.name.split(".").pop()?.toLowerCase();

  if (!rules.extensions.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${rules.extensions.join(", ")}`,
    };
  }

  if (file.type && !rules.mimeTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid MIME type. Expected ${rules.mimeTypes.join(" or ")}`,
    };
  }

  if (file.size > rules.maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size: ${Math.round(rules.maxSize / 1024 / 1024)}MB`,
    };
  }

  return { valid: true };
}

export function getUploadSubdir(type: UploadFileType): string {
  const map: Record<UploadFileType, string> = {
    video: "videos",
    pdf: "pdfs",
    presentation: "presentations",
  };
  return map[type];
}
