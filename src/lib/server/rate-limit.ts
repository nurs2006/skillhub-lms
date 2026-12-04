import "server-only";
import { NextResponse } from "next/server";

/**
 * Ограничение частоты запросов (угроза № 6 модели угроз, задача #33): защита входа и дорогих ИИ-запросов от перегрузки.
 * Скользящее окно в памяти процесса — достаточно для пилота с одним экземпляром приложения.
 * RATE_LIMIT_MULTIPLIER увеличивает лимиты (в CI автотесты входят десятки раз в минуту с одного адреса).
 */
const hits = new Map<string, number[]>();

export const LIMITS = {
  login: { max: 20, windowMs: 60_000 }, // попыток входа с одного IP в минуту
  question: { max: 10, windowMs: 60_000 }, // вопросов к ИИ от одного пользователя в минуту
  draft: { max: 20, windowMs: 60_000 }, // черновиков ИИ от одного наставника в минуту
} as const;

export function hit(key: string, max: number, windowMs: number, now = Date.now()): { ok: boolean; retryAfterSec: number } {
  const limit = max * Math.max(1, Number(process.env.RATE_LIMIT_MULTIPLIER ?? 1));
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfterSec: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.delete(hits.keys().next().value as string); // память не растёт бесконечно
  return { ok: true, retryAfterSec: 0 };
}

/** IP клиента: за прокси Caddy — первый адрес из X-Forwarded-For. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
}

/** null — запрос разрешён; иначе готовый ответ 429 с Retry-After. */
export function limited(kind: keyof typeof LIMITS, id: string | number): NextResponse | null {
  const { max, windowMs } = LIMITS[kind];
  const r = hit(`${kind}:${id}`, max, windowMs);
  return r.ok ? null : NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(r.retryAfterSec) } });
}
