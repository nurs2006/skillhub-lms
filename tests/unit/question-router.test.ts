import { describe, expect, it } from "vitest";
import { buildPrompt, classifyByRules, parseModelAnswer } from "@/lib/question-router";

describe("question router (ЛЗ 12)", () => {
  it("parses only allowed labels, otherwise mentor (правило отказа)", () => {
    expect(parseModelAnswer(" formulas\n")).toBe("formulas");
    expect(parseModelAnswer("Charts.")).toBe("charts");
    expect(parseModelAnswer("unsure")).toBe("mentor");
    expect(parseModelAnswer("Я думаю, это формулы")).toBe("mentor");
  });
  it("rules: does not match «ии» inside words and routes org questions to mentor", () => {
    expect(classifyByRules("Как построить круговую диаграмму?")).toBe("charts");
    expect(classifyByRules("Не могу войти, пароль не подходит")).toBe("mentor");
    expect(classifyByRules("Что-то непонятное")).toBe("mentor");
  });
  it("prompt contains the question and few-shot examples", () => {
    const p = buildPrompt("ВПР қалай жұмыс істейді?");
    expect(p).toContain("ВПР қалай жұмыс істейді?");
    expect(p).toContain("Класс: analysis");
  });
});
