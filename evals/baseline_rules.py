"""ЛЗ 12. Базовое решение без ИИ: правила по ключевым словам (kk/ru).

Запуск: python3 evals/baseline_rules.py evals/question-routing.jsonl
Метрики: accuracy, macro-F1 (классы неравномерны), матрица ошибок, отдельный результат по «сложным» примерам.
Ограничение: правила писала та же команда, что видела набор, — оценка оптимистична. Для честной оценки нужен отложенный набор.
"""
import collections
import json
import sys

RULES = [  # (класс, ключевые подстроки) — порядок важен, первое совпадение
    ("mentor", ["пароль", "войти", "құпиясөз", "дедлайн", "тапсыру", "компания", "перенести"]),
    ("charts", ["диаграмм", "график", "подпис", "ось", "оси"]),
    ("analysis", ["сводн", "жиынтық", "сүзгі", "фильтр", "сортир", "дубликат", "іріктеу", "іріктей"]),
    ("formatting", ["границ", "түс", "цвет", "объедин", "шартты", "условн", "красн", "пішімде"]),
    ("formulas", ["формул", "впр", "сумм", "счёт", "счет", "ссылк", "#знач", "функци"]),
    ("data_entry", ["енгіз", "заполн", "отмен", "удалил", "жолға", "ввод"]),
    ("interface", ["парақ", "лист", "қойынды", "таспа", "закреп", "строка формул"]),
]
FALLBACK = "mentor"  # правило отказа: не уверены — к наставнику


def predict(question):
    q = question.lower()
    for label, keys in RULES:
        if any(k in q for k in keys):
            return label
    return FALLBACK


def evaluate(path):
    rows = [json.loads(l) for l in open(path, encoding="utf-8")]
    labels = sorted({r["label"] for r in rows})
    pred = [predict(r["question"]) for r in rows]
    gold = [r["label"] for r in rows]
    acc = sum(p == g for p, g in zip(pred, gold)) / len(rows)
    f1s = {}
    for c in labels:
        tp = sum(p == c and g == c for p, g in zip(pred, gold))
        fp = sum(p == c and g != c for p, g in zip(pred, gold))
        fn = sum(p != c and g == c for p, g in zip(pred, gold))
        prec = tp / (tp + fp) if tp + fp else 0.0
        rec = tp / (tp + fn) if tp + fn else 0.0
        f1s[c] = 2 * prec * rec / (prec + rec) if prec + rec else 0.0
    hard = [(p, r["label"]) for p, r in zip(pred, rows) if r["hard"]]
    errors = [
        {"id": r["id"], "question": r["question"], "gold": r["label"], "pred": p}
        for p, r in zip(pred, rows)
        if p != r["label"]
    ]
    confusion = collections.Counter((g, p) for p, g in zip(pred, gold) if p != g)
    return {
        "n": len(rows),
        "accuracy": round(acc, 3),
        "macro_f1": round(sum(f1s.values()) / len(f1s), 3),
        "f1_by_class": {k: round(v, 2) for k, v in f1s.items()},
        "hard_accuracy": round(sum(p == g for p, g in hard) / len(hard), 3),
        "hard_n": len(hard),
        "errors": errors,
        "confusion": {f"{g}->{p}": n for (g, p), n in confusion.items()},
    }


if __name__ == "__main__":
    print(json.dumps(evaluate(sys.argv[1] if len(sys.argv) > 1 else "evals/question-routing.jsonl"), ensure_ascii=False, indent=2))
