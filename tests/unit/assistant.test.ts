// ИИ-помощник: ответ только по материалам курса, со ссылками; без ссылок или с выдуманной ссылкой — не показываем.
import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { Bm25, buildAnswerPrompt, detectLang, isOrgQuestion, parseAnswer, tokenize, type KnowledgeDoc } from "@/lib/assistant";
import { answerQuestion } from "@/lib/server/assistant";

const docs: KnowledgeDoc[] = [
  { id: "a", kind: "pdf", title: "Формулалар", text: "СУММ функциясы үлкен ауқымдарды қосады: =СУММ(D2:D100).", lessonSlug: "data-entry" },
  { id: "b", kind: "slides", title: "Пішімдеу", text: "Ctrl + 1 пернелері «Формат ячеек» терезесін ашады.", lessonSlug: "formatting" },
  { id: "c", kind: "faq", title: "Как работает ВПР?", text: "ВПР ищет значение в первом столбце диапазона.", faqId: 7 },
];

function server(handler: http.RequestListener): Promise<{ url: string; close: () => void }> {
  return new Promise((resolve) => {
    const s = http.createServer(handler).listen(0, "127.0.0.1", () => {
      const { port } = s.address() as AddressInfo;
      resolve({ url: `http://127.0.0.1:${port}`, close: () => { s.closeAllConnections(); s.close(); } });
    });
  });
}

afterEach(() => {
  delete process.env.OLLAMA_URL;
  delete process.env.AI_ANSWER_TIMEOUT_MS;
});

describe("поиск по материалам", () => {
  it("основы слов: окончания kk/ru не мешают", () => {
    expect(tokenize("Бағандардың")).toEqual(tokenize("бағандар"));
    expect(tokenize("Как работает ВПР?")).toEqual(["работ", "впр"]);
  });
  it("находит нужный фрагмент первым", () => {
    const index = new Bm25(docs);
    expect(index.search("СУММ қалай жазылады?")[0].doc.id).toBe("a");
    expect(index.search("Формат ячеек терезесін қалай ашамын")[0].doc.id).toBe("b");
    expect(index.search("ВПР не работает")[0].doc.id).toBe("c");
    expect(index.search("зарплата стажёра")).toEqual([]);
  });
  it("язык ответа = язык вопроса", () => {
    expect(detectLang("Парақты қалай жасырамын?")).toBe("kz");
    expect(detectLang("Как скрыть лист?")).toBe("ru");
    expect(buildAnswerPrompt("Парақты қалай жасырамын?", [])).toContain("на казахском");
  });
});

describe("организационные вопросы — только наставнику", () => {
  it("зарплата, пароль, отпуск не обрабатываются ИИ", async () => {
    expect(isOrgQuestion("Жалақы қашан түседі?")).toBe(true);
    expect(isOrgQuestion("Я забыл пароль")).toBe(true);
    expect(isOrgQuestion("Как скрыть лист?")).toBe(false);
    const r = await answerQuestion("Жалақы қашан түседі?");
    expect(r).toEqual({ answer: null, sources: [], source: "search" });
  });
});

describe("проверка ответа модели", () => {
  it("принимает ответ со ссылками на существующие источники", () => {
    expect(parseAnswer("Нажмите Ctrl + 1 [2]. Это окно формата [2][1].", 2)).toEqual({ text: "Нажмите Ctrl + 1 [2]. Это окно формата [2][1].", cited: [1, 2] });
  });
  it("отклоняет отказ, ответ без ссылок и ссылку на несуществующий источник", () => {
    expect(parseAnswer("NO_ANSWER", 3)).toBeNull();
    expect(parseAnswer("Нажмите Ctrl + 1.", 3)).toBeNull();
    expect(parseAnswer("Используйте макрос [5].", 3)).toBeNull();
    expect(parseAnswer("   ", 3)).toBeNull();
  });
});

describe("answerQuestion: отказоустойчивость", () => {
  it("без модели — только найденные источники, ответа нет", async () => {
    const r = await answerQuestion("СУММ функциясы қалай жазылады?");
    expect(r.answer).toBeNull();
    expect(r.source).toBe("search");
  });
  it("модель ответила со ссылкой — ответ и только процитированные источники", async () => {
    const s = await server((_req, res) => res.end(JSON.stringify({ response: "=СУММ(диапазон) жазылады [1]." })));
    process.env.OLLAMA_URL = s.url;
    const r = await answerQuestion("СУММ функциясы қалай жазылады?");
    s.close();
    expect(r.source).toBe("llm");
    expect(r.answer).toContain("[1]");
    expect(r.sources.map((x) => x.n)).toEqual([1]);
  });
  it("модель «выдумала» источник — ответ не показываем", async () => {
    const s = await server((_req, res) => res.end(JSON.stringify({ response: "Используйте VBA-макрос [9]." })));
    process.env.OLLAMA_URL = s.url;
    const r = await answerQuestion("СУММ функциясы қалай жазылады?");
    s.close();
    expect(r.answer).toBeNull();
  });
  it("модель зависла — по тайм-ауту вопрос не теряется", async () => {
    const s = await server(() => { /* не отвечает */ });
    process.env.OLLAMA_URL = s.url;
    process.env.AI_ANSWER_TIMEOUT_MS = "300";
    const t = Date.now();
    const r = await answerQuestion("СУММ функциясы қалай жазылады?");
    s.close();
    expect(r.answer).toBeNull();
    expect(Date.now() - t).toBeLessThan(3000);
  });
});
