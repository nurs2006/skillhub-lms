// Утилиты интерфейса и проверка загружаемых файлов (US-12, НФТ-14).
import { describe, expect, it } from "vitest";
import { calculateProgress, cn, formatRelativeTime } from "@/lib/utils/cn";
import { formatFileSize } from "@/lib/utils/format-file-size";
import { formatNumber, getLocaleNumberFormat } from "@/lib/utils/format-number";
import { generateId, slugify } from "@/lib/utils/slugify";
import { contentMatchesType, getUploadSubdir, validateFile } from "@/lib/utils/file-validation";

const file = (name: string, type: string, size: number) => ({ name, type, size }) as File;

describe("утилиты", () => {
  it("процент прогресса без деления на ноль", () => {
    expect(calculateProgress(3, 8)).toBe(38);
    expect(calculateProgress(0, 0)).toBe(0);
  });
  it("классы Tailwind объединяются без конфликтов", () => {
    expect(cn("p-2", false && "x", "p-4")).toBe("p-4");
  });
  it("относительное время", () => {
    expect(formatRelativeTime(new Date().toISOString())).toBe("Today");
    expect(formatRelativeTime(new Date(Date.now() - 86_400_000).toISOString())).toBe("Yesterday");
    expect(formatRelativeTime(new Date(Date.now() - 3 * 86_400_000).toISOString())).toBe("3 days ago");
    expect(formatRelativeTime(new Date(Date.now() - 14 * 86_400_000).toISOString())).toBe("2 weeks ago");
  });
  it("размер файла", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(48.6 * 1024)).toBe("48.6 KB");
  });
  it("числа по локали kk/ru", () => {
    expect(getLocaleNumberFormat("ru")).toBe("ru-RU");
    expect(getLocaleNumberFormat("kz")).toBe("kk-KZ");
    expect(formatNumber(14450, "ru").replace(/\s/g, " ")).toBe("14 450");
  });
  it("slug и идентификаторы", () => {
    expect(slugify("  Excel from Scratch! ")).toBe("excel-from-scratch");
    expect(generateId("mat")).toMatch(/^mat-\d+-[a-z0-9]+$/);
  });
});

describe("проверка загружаемых файлов", () => {
  it("принимает PDF нужного типа и размера", () => {
    expect(validateFile(file("a.pdf", "application/pdf", 1000), "pdf")).toEqual({ valid: true });
  });
  it("отклоняет чужое расширение, неверный MIME и слишком большой файл", () => {
    expect(validateFile(file("a.exe", "application/pdf", 10), "pdf").valid).toBe(false);
    expect(validateFile(file("a.pdf", "text/html", 10), "pdf").valid).toBe(false);
    expect(validateFile(file("a.pdf", "application/pdf", 60 * 1024 * 1024), "pdf").valid).toBe(false);
  });
  it("подкаталоги загрузок", () => {
    expect(getUploadSubdir("video")).toBe("videos");
    expect(getUploadSubdir("presentation")).toBe("presentations");
  });
  it("сигнатура: MP4 и PPTX распознаются, переименованный файл — нет", () => {
    const mp4 = new Uint8Array([0, 0, 0, 24, ...[..."ftypisom"].map((c) => c.charCodeAt(0)), 0, 0]);
    expect(contentMatchesType(mp4, "video")).toBe(true);
    expect(contentMatchesType(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), "presentation")).toBe(true);
    expect(contentMatchesType(new Uint8Array([0x4d, 0x5a, 0x90, 0x00]), "presentation")).toBe(false);
  });
});
