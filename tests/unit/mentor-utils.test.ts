import { describe, expect, it } from "vitest";
import { isStuck, menteesToCsv, percent, type MenteeRow } from "@/lib/mentor-utils";

describe("percent", () => {
  it("rounds and clamps", () => {
    expect(percent(3, 8)).toBe(38);
    expect(percent(9, 8)).toBe(100);
    expect(percent(0, 0)).toBe(0);
  });
});

describe("isStuck (US-09)", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  it("flags 7+ days without activity when a course is unfinished", () => {
    expect(isStuck("2026-11-24T12:00:00Z", [{ percent: 50 }], now)).toBe(true);
  });
  it("does not flag recent activity", () => {
    expect(isStuck("2026-11-30T12:00:00Z", [{ percent: 50 }], now)).toBe(false);
  });
  it("does not flag when everything is finished", () => {
    expect(isStuck(null, [{ percent: 100 }], now)).toBe(false);
  });
  it("flags never-active employee with an assigned course", () => {
    expect(isStuck(null, [{ percent: 0 }], now)).toBe(true);
  });
});

describe("menteesToCsv (US-10)", () => {
  const row: MenteeRow = {
    id: 1,
    name: "=Айгерим",
    email: "a@x.kz",
    mentorId: 2,
    lastActiveAt: null,
    stuck: true,
    overallPercent: 25,
    courses: [
      {
        courseId: "c",
        courseTitle: 'Excel, "с нуля"',
        totalLessons: 8,
        completedLessons: 2,
        percent: 25,
        incompleteLessonTitles: [],
        lastAccessedAt: null,
      },
    ],
  };
  const csv = menteesToCsv([row]);
  it("starts with BOM and header", () => {
    expect(csv.startsWith("﻿employee,email,course")).toBe(true);
  });
  it("escapes quotes/commas and neutralises formulas", () => {
    expect(csv).toContain(`'=Айгерим`);
    expect(csv).toContain(`"Excel, ""с нуля"""`);
    expect(csv).toContain(",2,8,25,,yes");
  });
});
