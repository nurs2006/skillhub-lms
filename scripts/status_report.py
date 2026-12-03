"""ЛЗ 13. ИИ-ассистент руководителя проекта: еженедельный статус-отчёт.

Принцип: ВСЕ числа считает скрипт, модель только формулирует текст по готовым данным.
1) Собирает из GitHub API: закрытые/открытые задачи за период, задачи в работе (с исполнителем), слитые PR,
   задачи с меткой risk/blocked и «застывшие» задачи (нет обновлений ≥ --stale-days дней).
2) Формирует промпт по шаблону docs/process/prompts/status-report.md (роль, адресат, данные как единственный источник,
   запреты, формат).
3) Если задан OLLAMA_URL — отправляет промпт локальной модели; иначе печатает промпт (режим «без ИИ»).
4) Автоматическая сверка: каждое число и каждая ссылка #N в тексте модели должны встречаться в данных.
   Найденное попадает в verify.json и в конец отчёта. Это помощь проверяющему, а не замена: смысл проверяет человек.

Запуск:
  GITHUB_TOKEN=... OLLAMA_URL=http://localhost:11434 python3 scripts/status_report.py nurs2006/skillhub-lms --days 7 --out out/
  python3 scripts/status_report.py --data docs/process/status-data-2026-12-02.json --out out/   # по сохранённому срезу
Выход в --out: data.json, prompt.txt, report.md, verify.json, run.json (модель, время генерации).
"""
import argparse
import datetime as dt
import json
import os
import pathlib
import re
import time
import urllib.request

API = "https://api.github.com"
DISCLOSURE = ("Отчёт подготовлен с помощью локальной языковой модели по данным GitHub; числа посчитаны скриптом, "
              "текст проверен руководителем проекта.")
TEMPLATE = pathlib.Path(__file__).resolve().parent.parent / "docs/process/prompts/status-report.md"


def gh(path):
    req = urllib.request.Request(API + path, headers={"Accept": "application/vnd.github+json"})
    if os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", f"Bearer {os.environ['GITHUB_TOKEN']}")
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def collect(repo, days, stale_days, now=None):
    now = now or dt.datetime.now(dt.timezone.utc)
    since = now - dt.timedelta(days=days)
    iso = since.strftime("%Y-%m-%dT%H:%M:%SZ")
    issues = [i for i in gh(f"/repos/{repo}/issues?state=all&per_page=100") if "pull_request" not in i]
    labels = lambda i: {l["name"] for l in i["labels"]}
    ref = lambda i: f"#{i['number']} {i['title']}"
    days_since = lambda s: (now - dt.datetime.fromisoformat(s.replace("Z", "+00:00"))).days
    closed = [i for i in issues if i["state"] == "closed" and i["closed_at"] and i["closed_at"] >= iso
              and i.get("state_reason") != "not_planned"]
    open_ = [i for i in issues if i["state"] == "open"]
    prs = [p for p in gh(f"/repos/{repo}/pulls?state=closed&per_page=100") if p.get("merged_at") and p["merged_at"] >= iso]
    stale = [i for i in open_ if days_since(i["updated_at"]) >= stale_days]
    # Главное за период — сначала истории MVP, потом остальные истории, потом прочее (правило, а не выбор модели)
    rank = lambda i: (0 if "MVP" in labels(i) else 1 if "story" in labels(i) else 2, -i["number"])
    return {
        "period": f"{since.date()} — {now.date()}",
        "closed_issues_count": len(closed),
        "closed_issues": [ref(i) for i in closed],
        "highlights": [ref(i) for i in sorted(closed, key=rank)[:5]],
        "open_issues_count": len(open_),
        "in_progress": [ref(i) for i in open_ if i.get("assignee")],
        "blocked": [ref(i) for i in open_ if "blocked" in labels(i)],
        "risks": [ref(i) for i in open_ if "risk" in labels(i)],
        "needs_sponsor": [ref(i) for i in open_ if "needs-sponsor" in labels(i)],
        "_stale_threshold_days": stale_days,
        "stale": [f"{ref(i)} (без обновлений {days_since(i['updated_at'])} дн.)" for i in stale],
        "merged_prs_count": len(prs),
        "merged_prs": [f"#{p['number']} {p['title']}" for p in prs],
    }


def add_status(data):
    """Цвет статуса — правило, а не мнение модели (docs/process/prompts/status-report.md)."""
    if data.get("blocked"):
        data["status"], data["status_reason"] = "красный", f"есть заблокированные задачи: {len(data['blocked'])}"
    elif data.get("risks") or data.get("stale"):
        data["status"] = "жёлтый"
        data["status_reason"] = (f"блокеров нет, открытых рисков: {len(data.get('risks', []))}, "
                                 f"застывших задач: {len(data.get('stale', []))}")
    else:
        data["status"], data["status_reason"] = "зелёный", "блокеров, рисков и застывших задач нет"
    return data


def build_prompt(data):
    text = TEMPLATE.read_text(encoding="utf-8")
    template = text.split("```text\n", 1)[1].split("```", 1)[0]
    shown = {k: v for k, v in data.items() if not k.startswith("_")}  # служебные пометки модели не нужны
    return template.replace("{data}", json.dumps(shown, ensure_ascii=False, indent=2))


def ask_ollama(prompt, model):
    body = json.dumps({"model": model, "prompt": prompt, "stream": False, "options": {"temperature": 0}}).encode()
    req = urllib.request.Request(os.environ["OLLAMA_URL"].rstrip("/") + "/api/generate", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as r:
        return json.load(r)


def verify(report, data):
    """Числа и ссылки #N в тексте модели, которых нет в данных. Номера пунктов списка («1)», «2.») не считаются."""
    src = json.dumps(data, ensure_ascii=False)
    src_refs = set(re.findall(r"#(\d+)", src))
    src_nums = set(re.findall(r"\d+", src))
    body = re.sub(r"(?m)^\s*(?:#+\s*)?\**\d+[.)]", "", report)  # нумерация разделов и пунктов
    refs = re.findall(r"#(\d+)", body)
    nums = re.findall(r"(?<![#\d])\d+", re.sub(r"#\d+", "", body))
    return {
        "refs_total": len(refs),
        "refs_not_in_data": sorted({r for r in refs if r not in src_refs}, key=int),
        "numbers_total": len(nums),
        "numbers_not_in_data": sorted({n for n in nums if n not in src_nums}, key=int),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("repo", nargs="?", default="nurs2006/skillhub-lms")
    ap.add_argument("--days", type=int, default=7)
    ap.add_argument("--stale-days", type=int, default=5)
    ap.add_argument("--data", help="взять сохранённый срез данных (JSON) вместо GitHub API")
    ap.add_argument("--model", default=os.environ.get("OLLAMA_MODEL", "qwen2.5:7b"))
    ap.add_argument("--out", help="папка для data.json, prompt.txt, report.md, verify.json, run.json")
    a = ap.parse_args()

    data = json.load(open(a.data, encoding="utf-8")) if a.data else collect(a.repo, a.days, a.stale_days)
    data = add_status(data)
    prompt = build_prompt(data)
    out = pathlib.Path(a.out) if a.out else None
    if out:
        out.mkdir(parents=True, exist_ok=True)
        (out / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        (out / "prompt.txt").write_text(prompt, encoding="utf-8")

    if not os.environ.get("OLLAMA_URL"):
        print(prompt)
        return
    t = time.perf_counter()
    res = ask_ollama(prompt, a.model)
    seconds = round(time.perf_counter() - t, 1)
    report = res["response"].strip()
    check = verify(report, data)
    run = {"model": a.model, "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
           "generation_seconds": seconds, "prompt_tokens": res.get("prompt_eval_count"),
           "output_tokens": res.get("eval_count"), "period": data.get("period")}
    md = (f"{report}\n\n---\n{DISCLOSURE}\n\n"
          f"_Автосверка: ссылок #N — {check['refs_total']}, не найдено в данных: {check['refs_not_in_data'] or 'нет'}; "
          f"чисел — {check['numbers_total']}, не найдено в данных: {check['numbers_not_in_data'] or 'нет'}. "
          f"Модель {a.model}, генерация {seconds} с._\n")
    print(md)
    if out:
        (out / "report.md").write_text(md, encoding="utf-8")
        (out / "verify.json").write_text(json.dumps(check, ensure_ascii=False, indent=1), encoding="utf-8")
        (out / "run.json").write_text(json.dumps(run, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
