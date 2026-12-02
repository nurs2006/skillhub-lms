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
    ],
    extensions: [".pptx"], // НФТ-14: только PDF, MP4, PPTX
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

/**
 * US-12 / НФТ-14: проверка содержимого по сигнатуре («магическим байтам»),
 * чтобы исполняемый файл с переименованным расширением не прошёл проверку.
 */
export function contentMatchesType(bytes: Uint8Array, type: UploadFileType): boolean {
  const ascii = (start: number, text: string) =>
    text.split("").every((ch, i) => bytes[start + i] === ch.charCodeAt(0));
  if (type === "pdf") return ascii(0, "%PDF-");
  if (type === "video") return bytes.length > 12 && ascii(4, "ftyp"); // ISO BMFF (MP4)
  if (type === "presentation") return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04; // ZIP (OOXML)
  return false;
}
