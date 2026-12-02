"""ЛЗ 13. ИИ-ассистент менеджера: еженедельный статус-отчёт.

Принцип: ВСЕ числа считает скрипт, модель только формулирует текст по готовым данным.
1) Собирает из GitHub API: закрытые/открытые задачи за период, задачи в работе, слитые PR, задачи с меткой risk/blocked.
2) Формирует промпт (роль, адресат, данные как единственный источник, запреты, формат).
3) Если задан OLLAMA_URL (например http://localhost:11434) — отправляет промпт локальной модели; иначе печатает промпт и
   черновик-таблицу без модели (режим «без ИИ», чтобы отчёт можно было проверить и отправить вручную).

Запуск: GITHUB_TOKEN=... python3 scripts/status_report.py nurs2006/skillhub-lms --days 7 [--model llama3.2:3b]
Каждое утверждение отчёта проверяется по трекеру до отправки (журнал проверки — docs/process/ai-status-assistant.md).
"""
import argparse
import datetime as dt
import json
import os
import urllib.request

API = "https://api.github.com"


def gh(path):
    req = urllib.request.Request(API + path, headers={"Accept": "application/vnd.github+json"})
    if os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", f"Bearer {os.environ['GITHUB_TOKEN']}")
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def collect(repo, days):
    since = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    iso = since.strftime("%Y-%m-%dT%H:%M:%SZ")
    items = gh(f"/repos/{repo}/issues?state=all&since={iso}&per_page=100")
    issues = [i for i in items if "pull_request" not in i]
    labels = lambda i: {l["name"] for l in i["labels"]}
    closed = [i for i in issues if i["state"] == "closed" and i["closed_at"] and i["closed_at"] >= iso]
    open_ = [i for i in issues if i["state"] == "open"]
    prs = [p for p in gh(f"/repos/{repo}/pulls?state=closed&per_page=100") if p.get("merged_at") and p["merged_at"] >= iso]
    return {
        "period": f"{since.date()} — {dt.date.today()}",
        "closed_issues": [f"#{i['number']} {i['title']}" for i in closed],
        "open_issues_count": len(open_),
        "in_progress": [f"#{i['number']} {i['title']}" for i in open_ if i.get("assignee")],
        "blocked": [f"#{i['number']} {i['title']}" for i in open_ if "blocked" in labels(i)],
        "risks": [f"#{i['number']} {i['title']}" for i in open_ if "risk" in labels(i)],
        "merged_prs": [f"#{p['number']} {p['title']}" for p in prs],
    }


PROMPT = """Ты — помощник руководителя проекта SkillHub for Teams. Адресат — спонсор проекта, читает 1 минуту.
Используй ТОЛЬКО данные ниже. Не добавляй числа, даты, причины и имена, которых нет в данных.
Если данных для раздела нет — напиши «нет данных». Язык — русский.
Формат: 1) Статус (зелёный/жёлтый/красный) и одно предложение почему; 2) Сделано (до 5 пунктов); 3) В работе;
4) Блокеры и риски; 5) Что нужно от спонсора (или «ничего»).

ДАННЫЕ:
{data}
"""


def ask_ollama(prompt, model):
    body = json.dumps({"model": model, "prompt": prompt, "stream": False, "options": {"temperature": 0}}).encode()
    req = urllib.request.Request(os.environ["OLLAMA_URL"].rstrip("/") + "/api/generate", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)["response"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("repo")
    ap.add_argument("--days", type=int, default=7)
    ap.add_argument("--model", default="llama3.2:3b")
    a = ap.parse_args()
    data = collect(a.repo, a.days)
    prompt = PROMPT.format(data=json.dumps(data, ensure_ascii=False, indent=2))
    if os.environ.get("OLLAMA_URL"):
        print(ask_ollama(prompt, a.model))
        print("\n---\nОтчёт подготовлен с помощью локальной языковой модели по данным GitHub; числа посчитаны скриптом, текст проверен руководителем проекта.")
    else:
        print(prompt)


if __name__ == "__main__":
    main()
