// ЛЗ 11: отказоустойчивость ИИ-маршрутизатора (НФТ-17, ADR-0003).
// Модель недоступна, зависла или ответила мусором → вопрос не теряется: работает запасной классификатор.
import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { classifyQuestion } from "@/lib/server/ai";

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
  delete process.env.AI_TIMEOUT_MS;
});

describe("ИИ-маршрутизатор: отказоустойчивость", () => {
  it("модель отвечает → источник llm", async () => {
    const s = await server((_req, res) => res.end(JSON.stringify({ response: "charts" })));
    process.env.OLLAMA_URL = s.url;
    expect(await classifyQuestion("Как построить круговую диаграмму?")).toEqual({ topic: "charts", source: "llm" });
    s.close();
  });

  it("модель недоступна (порт закрыт) → правила", async () => {
    process.env.OLLAMA_URL = "http://127.0.0.1:9";
    expect(await classifyQuestion("Как построить круговую диаграмму?")).toEqual({ topic: "charts", source: "rules" });
  });

  it("модель зависла → по тайм-ауту правила, вопрос не ждёт дольше лимита", async () => {
    const s = await server(() => {
      /* никогда не отвечает */
    });
    process.env.OLLAMA_URL = s.url;
    process.env.AI_TIMEOUT_MS = "300";
    const t0 = Date.now();
    const r = await classifyQuestion("Можно перенести дедлайн?");
    expect(r).toEqual({ topic: "mentor", source: "rules" });
    expect(Date.now() - t0).toBeLessThan(1500);
    s.close();
  });

  it("модель отвечает мусором → наставнику (правило отказа)", async () => {
    const s = await server((_req, res) => res.end(JSON.stringify({ response: "Я думаю, это про формулы" })));
    process.env.OLLAMA_URL = s.url;
    expect(await classifyQuestion("Почему формула не считает?")).toEqual({ topic: "mentor", source: "llm" });
    s.close();
  });

  it("сервер модели вернул 500 → правила", async () => {
    const s = await server((_req, res) => {
      res.statusCode = 500;
      res.end("boom");
    });
    process.env.OLLAMA_URL = s.url;
    expect((await classifyQuestion("Как сделать сводную таблицу?")).source).toBe("rules");
    s.close();
  });
});
