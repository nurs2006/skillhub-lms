// Угроза № 6 (#33): ограничение частоты входа и запросов к ИИ.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clientIp, hit } from "@/lib/server/rate-limit";

// В CI задан RATE_LIMIT_MULTIPLIER=50 для интеграционных тестов — здесь проверяем настоящий лимит.
const saved = process.env.RATE_LIMIT_MULTIPLIER;
beforeEach(() => { process.env.RATE_LIMIT_MULTIPLIER = "1"; });
afterEach(() => { if (saved === undefined) delete process.env.RATE_LIMIT_MULTIPLIER; else process.env.RATE_LIMIT_MULTIPLIER = saved; });

describe("ограничение частоты запросов", () => {
  it("пропускает до лимита, затем 429 с Retry-After", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(hit("t1", 3, 60_000, t + i).ok).toBe(true);
    const r = hit("t1", 3, 60_000, t + 10);
    expect(r.ok).toBe(false);
    expect(r.retryAfterSec).toBe(60);
  });
  it("окно скользит: через минуту снова можно", () => {
    const t = 2_000_000;
    for (let i = 0; i < 3; i++) hit("t2", 3, 60_000, t);
    expect(hit("t2", 3, 60_000, t + 60_001).ok).toBe(true);
  });
  it("разные ключи (пользователи, IP) не мешают друг другу", () => {
    const t = 3_000_000;
    for (let i = 0; i < 3; i++) hit("a", 3, 60_000, t);
    expect(hit("a", 3, 60_000, t).ok).toBe(false);
    expect(hit("b", 3, 60_000, t).ok).toBe(true);
  });
  it("множитель для автотестов", () => {
    process.env.RATE_LIMIT_MULTIPLIER = "2";
    const t = 4_000_000;
    for (let i = 0; i < 6; i++) expect(hit("m", 3, 60_000, t).ok).toBe(true);
    expect(hit("m", 3, 60_000, t).ok).toBe(false);
  });
  it("IP берётся из X-Forwarded-For за прокси", () => {
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "10.0.0.7, 172.18.0.2" } }))).toBe("10.0.0.7");
  });
});
