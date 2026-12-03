"""ЛЗ 12. Прогон языковой модели на наборе через локальный Ollama.

Режимы:
  zero — инструкция без примеров; few — инструкция + 4 примера;
  app  — ровно тот промпт и разбор ответа, что в приложении (src/lib/question-router.ts: buildPrompt, parseModelAnswer).
Запуск: OLLAMA_URL=http://localhost:11434 python3 evals/run_llm.py evals/question-routing-holdout2.jsonl --mode app --model qwen2.5:3b
Метрики считаются той же функцией, что у базового решения. Ответ вне списка классов или «unsure» → mentor (правило отказа).
Дополнительно: dangerous_org_to_lesson — организационный вопрос (эталон mentor) ушёл к уроку; avg_latency_ms.
"""
import argparse
import json
import os
import re
import sys
import time
import urllib.request

sys.path.insert(0, os.path.dirname(__file__))
from baseline_rules import evaluate  # noqa: E402

LABELS = ["interface", "data_entry", "formulas", "formatting", "charts", "analysis", "mentor"]
SYSTEM = (
    "Классифицируй вопрос сотрудника, изучающего курс Excel, в ОДИН класс: "
    "interface (окно, листы, вкладки, вид), data_entry (ввод, правка, копирование, автозаполнение), "
    "formulas (формулы, функции, ошибки формул), formatting (оформление, форматы, условное форматирование), "
    "charts (диаграммы и графики), analysis (сортировка, фильтры, сводные, итоги), "
    "mentor (организационные вопросы, доступ, сроки, неясные вопросы). "
    "Если не уверен — ответь unsure. Ответь только названием класса."
)
FEW = [("Как вставить новый лист?", "interface"), ("Почему СУММ возвращает 0?", "formulas"),
       ("Сводная кесте қалай жасаймын?", "analysis"), ("Когда дедлайн по курсу?", "mentor")]

# Копия buildPrompt из src/lib/question-router.ts — при изменении промпта в приложении обновить здесь.
APP_PROMPT = "\n".join([
    "Классифицируй вопрос сотрудника, изучающего курс Excel, в ОДИН класс:",
    "interface (окно, листы, вкладки, вид, сохранение), data_entry (ввод, правка, копирование, автозаполнение),",
    "formulas (формулы, функции, ошибки формул), formatting (оформление, форматы, условное форматирование),",
    "charts (диаграммы и графики), analysis (сортировка, фильтры, сводные таблицы, итоги),",
    "mentor (организационные вопросы, доступ, сроки, видео не открывается, неясные вопросы).",
    "Вопрос может быть на казахском или русском. Если не уверен — ответь unsure. Ответь только названием класса.",
    "",
    "Вопрос: Как вставить новый лист?\nКласс: interface",
    "Вопрос: Почему СУММ возвращает 0?\nКласс: formulas",
    "Вопрос: Сводная кесте қалай жасаймын?\nКласс: analysis",
    "Вопрос: Когда дедлайн по курсу?\nКласс: mentor",
    "",
    "Вопрос: {q}\nКласс:",
])

LATENCY = []


def build(question, mode):
    if mode == "app":
        return APP_PROMPT.replace("{q}", re.sub(r"\s+", " ", question)[:500])
    prompt = SYSTEM + "\n\n"
    if mode == "few":
        prompt += "".join(f"Вопрос: {q}\nКласс: {l}\n\n" for q, l in FEW)
    return prompt + f"Вопрос: {question}\nКласс:"


def parse(answer, mode):
    words = answer.strip().lower().split()
    word = words[0] if words else ""
    word = re.sub(r"[^a-z_]", "", word) if mode == "app" else word.strip(".,")
    return word if word in LABELS else "mentor"


def ask(question, mode, model):
    options = {"temperature": 0}
    if mode == "app":
        options["num_predict"] = 8  # как в src/lib/server/ai.ts
    body = json.dumps({"model": model, "prompt": build(question, mode), "stream": False, "options": options}).encode()
    req = urllib.request.Request(os.environ["OLLAMA_URL"].rstrip("/") + "/api/generate", data=body,
                                 headers={"Content-Type": "application/json"})
    t = time.perf_counter()
    with urllib.request.urlopen(req, timeout=120) as r:
        answer = json.load(r)["response"]
    LATENCY.append((time.perf_counter() - t) * 1000)
    return parse(answer, mode)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("path")
    ap.add_argument("--mode", choices=["zero", "few", "app"], default="zero")
    ap.add_argument("--model", default="qwen2.5:3b")
    a = ap.parse_args()
    import baseline_rules
    baseline_rules.predict = lambda q: ask(q, a.mode, a.model)
    result = evaluate(a.path)
    with open(a.path, encoding="utf-8") as f:
        gold = {r["id"]: r["label"] for r in map(json.loads, filter(str.strip, f))}
    result["dangerous_org_to_lesson"] = sum(1 for e in result.get("errors", []) if gold.get(e["id"]) == "mentor")
    result["avg_latency_ms"] = round(sum(LATENCY) / len(LATENCY)) if LATENCY else None
    result.update({"model": a.model, "mode": a.mode})
    print(json.dumps(result, ensure_ascii=False, indent=2))
