import "server-only";
import { buildPrompt, classifyByRules, parseModelAnswer, type Topic } from "@/lib/question-router";

export interface Classification {
  topic: Topic;
  source: "llm" | "rules";
}

/**
 * ИИ-маршрутизатор: локальная модель через Ollama (OLLAMA_URL, OLLAMA_MODEL).
 * Данные сотрудников не уходят во внешние API (требование по ПДн). При недоступности модели
 * или таймауте (AI_TIMEOUT_MS) — запасной классификатор на правилах, вопрос не теряется.
 */
export async function classifyQuestion(question: string): Promise<Classification> {
  const url = process.env.OLLAMA_URL;
  if (url) {
    try {
      const res = await fetch(url.replace(/\/$/, "") + "/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL ?? "qwen2.5:7b",
          prompt: buildPrompt(question),
          stream: false,
          options: { temperature: 0, num_predict: 8 },
        }),
        signal: AbortSignal.timeout(Number(process.env.AI_TIMEOUT_MS ?? 8000)),
      });
      if (res.ok) {
        const data = (await res.json()) as { response?: string };
        return { topic: parseModelAnswer(data.response ?? ""), source: "llm" };
      }
    } catch (error) {
      console.warn("AI classifier unavailable, falling back to rules:", (error as Error).message);
    }
  }
  return { topic: classifyByRules(question), source: "rules" };
}
