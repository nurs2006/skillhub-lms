"""ЛЗ 12. Прогон языковой модели на наборе (zero-shot и few-shot) через локальный Ollama.

Запуск: OLLAMA_URL=http://localhost:11434 python3 evals/run_llm.py evals/question-routing-holdout.jsonl --mode few --model llama3.2:3b
Метрики считаются той же функцией, что у базового решения. Ответ вне списка классов или «unsure» → mentor (правило отказа).
"""
import argparse
import json
import os
import urllib.request

import sys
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


def ask(question, mode, model):
    prompt = SYSTEM + "\n\n"
    if mode == "few":
        prompt += "".join(f"Вопрос: {q}\nКласс: {l}\n\n" for q, l in FEW)
    prompt += f"Вопрос: {question}\nКласс:"
    body = json.dumps({"model": model, "prompt": prompt, "stream": False, "options": {"temperature": 0}}).encode()
    req = urllib.request.Request(os.environ["OLLAMA_URL"].rstrip("/") + "/api/generate", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        answer = json.load(r)["response"].strip().split()[0].lower().strip(".,")
    return answer if answer in LABELS else "mentor"


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("path")
    ap.add_argument("--mode", choices=["zero", "few"], default="zero")
    ap.add_argument("--model", default="llama3.2:3b")
    a = ap.parse_args()
    import baseline_rules
    baseline_rules.predict = lambda q: ask(q, a.mode, a.model)
    print(json.dumps(evaluate(a.path), ensure_ascii=False, indent=2))
