"""ЛЗ 14. Данные для дашборда проекта: GitHub API + документы проекта → один JSON-срез.

Источники (каждое число на дашборде прослеживается до одного из них):
- GitHub API: истории (Issues с меткой story/MVP/epic:*), слитые PR (время цикла, пропускная способность), CI.
- docs/ops/dora-metrics.json — DORA (обновляется scripts/dora_dashboard.py).
- docs/security/raid.md — риски (P, влияние, EMV, владелец, статус).
- docs/plan/dependencies.md — внешние зависимости D-01…D-06 и их статус.
- docs/business/charter.md — вехи M1…M5 и бюджет (200 ч + 30 ч резерва, 889 тыс ₸, сервер 14 450 ₸/мес).
- data/timesheet.csv — журнал времени (факт часов); пока пуст — на дашборде так и показано.

Запуск: GITHUB_TOKEN=... python3 scripts/dashboard_data.py [--repo nurs2006/skillhub-lms] → docs/portfolio/dashboard/data.json
"""
import argparse
import csv
import datetime as dt
import json
import os
import pathlib
import re
import statistics
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
API = "https://api.github.com"

# Вехи из устава (docs/business/charter.md, раздел «Вехи»). Факт и свидетельство — по репозиторию и документам.
MILESTONES = [
    {"id": "M1", "short": "интервью и ADR", "name": "Gate 1: интервью, ADR-0002, размещение", "plan": "2026-10-19", "fact": "2026-10-19",
     "status": "done", "evidence": "2 интервью 02.10 (docs/requirements/interviews.md), ADR-0002; размещение не согласовано — план Б (D-01)"},
    {"id": "M2", "short": "прогресс и роли", "name": "Gate 2: серверный прогресс, роли, закрытая админка", "plan": "2026-11-09", "fact": None,
     "status": "done", "evidence": "US-01…US-04 закрыты; e2e-тесты доступа к маршрутам; дата факта до переноса в GitHub не зафиксирована"},
    {"id": "M3", "short": "MVP и панель", "name": "Gate 3: панель наставника, MVP закрыт", "plan": "2026-11-30", "fact": "2026-12-02",
     "status": "done", "evidence": "панель, FAQ, анонимный вопрос, «взять под крыло» в main; курс заказчика не получен (D-02, план Б)"},
    {"id": "M4", "short": "готовность", "name": "Gate 4: нагрузка, UAT, сканеры, откат", "plan": "2026-12-07", "fact": None,
     "status": "at_risk", "evidence": "локально пройдены: k6 p95 166 мс, учения бэкапа в Docker, автопрогон UAT, gitleaks/Trivy; нет сервера пилота и UAT с заказчиком"},
    {"id": "M5", "short": "релиз v1.0", "name": "Релиз v1.0: тег, инструкция, runbook", "plan": "2026-12-14", "fact": "2026-12-04",
     "status": "done", "evidence": "v1.0.0 выпущен 04.12 досрочно, образ в GHCR; runbook kk/ru есть"},
]

BUDGET = {"hours_plan": 200, "hours_reserve": 30, "rate_kzt": 4444, "labor_plan_kzt": 888800,
          "server_kzt_month": 14450, "server_months_plan": 1, "source": "docs/business/charter.md"}


def gh(path):
    req = urllib.request.Request(API + path, headers={"Accept": "application/vnd.github+json"})
    if os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", f"Bearer {os.environ['GITHUB_TOKEN']}")
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def md_table(path, first_cell_re):
    """Строки markdown-таблиц, первая ячейка которых подходит под regex."""
    rows = []
    for line in (ROOT / path).read_text(encoding="utf-8").splitlines():
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if re.fullmatch(first_cell_re, cells[0]):
                rows.append(cells)
    return rows


def num(s):
    return float(s.replace(",", ".").replace(" ", "")) if s else 0.0


def risks():
    out = []
    for c in md_table("docs/security/raid.md", r"R-\d+"):
        out.append({"id": c[0], "text": c[1], "p": num(c[2]), "impact_h": num(c[3]), "emv_h": num(c[4]),
                    "owner": c[5], "strategy": c[6], "trigger": c[7], "review": c[9], "status": c[10]})
    return out


def dependencies():
    return [{"id": c[0], "what": c[1], "from": c[2], "owner": c[3], "confirm_by": c[4], "blocks": c[5],
             "plan_b": c[6], "status": c[7]} for c in md_table("docs/plan/dependencies.md", r"D-\d+")]


def timesheet():
    path = ROOT / "data/timesheet.csv"
    if not path.exists():
        return []
    with open(path, encoding="utf-8") as f:
        return [r for r in csv.DictReader(r for r in f if not r.startswith("#"))]


def github(repo):
    issues = [i for i in gh(f"/repos/{repo}/issues?state=all&per_page=100") if "pull_request" not in i]
    labels = lambda i: [l["name"] for l in i["labels"]]
    stories = [{"number": i["number"], "title": i["title"], "state": i["state"],
                "state_reason": i.get("state_reason"), "closed_at": i["closed_at"],
                "mvp": "MVP" in labels(i), "priority": next((l for l in labels(i) if l in ("MVP", "Should", "Could")), None),
                "size": next((l[5:] for l in labels(i) if l.startswith("size:")), None),
                "epic": next((l[5:] for l in labels(i) if l.startswith("epic:")), None)}
               for i in issues if "story" in labels(i)]
    tasks = [{"number": i["number"], "title": i["title"], "state": i["state"], "labels": labels(i),
              "created_at": i["created_at"], "closed_at": i["closed_at"]} for i in issues if "story" not in labels(i)]
    prs = []
    for p in gh(f"/repos/{repo}/pulls?state=closed&base=main&per_page=100"):
        if not p.get("merged_at"):
            continue
        commits = gh(f"/repos/{repo}/pulls/{p['number']}/commits?per_page=100")
        first = min(ts(c["commit"]["author"]["date"]) for c in commits)
        prs.append({"number": p["number"], "title": p["title"], "created_at": p["created_at"], "merged_at": p["merged_at"],
                    "first_commit_at": first.isoformat(),
                    "cycle_h": round((ts(p["merged_at"]) - first).total_seconds() / 3600, 2),
                    "review_h": round((ts(p["merged_at"]) - ts(p["created_at"])).total_seconds() / 3600, 2)})
    open_prs = len(gh(f"/repos/{repo}/pulls?state=open&per_page=100"))
    return stories, tasks, sorted(prs, key=lambda p: p["merged_at"]), open_prs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default="nurs2006/skillhub-lms")
    ap.add_argument("--out", default="docs/portfolio/dashboard/data.json")
    a = ap.parse_args()
    stories, tasks, prs, open_prs = github(a.repo)
    cycle = [p["cycle_h"] for p in prs]
    q = statistics.quantiles(cycle, n=20) if len(cycle) >= 2 else [None] * 19
    planned = [s for s in stories if s["state_reason"] != "not_planned" and s["priority"] in ("MVP", "Should")]
    done = [s for s in planned if s["state"] == "closed"]
    hours_fact = sum(float(r["hours"]) for r in timesheet()) if timesheet() else None
    data = {
        "as_of": dt.date.today().isoformat(),
        "repo": a.repo,
        "milestones": MILESTONES,
        "scope": {"planned_stories": len(planned), "done_stories": len(done),
                  "mvp_total": sum(s["mvp"] for s in planned), "mvp_done": sum(s["mvp"] for s in done)},
        "stories": stories,
        "tasks": tasks,
        "flow": {"merged_prs": len(prs), "open_prs_wip": open_prs,
                 "cycle_time_h_median": round(statistics.median(cycle), 2) if cycle else None,
                 "cycle_time_h_p85": round(q[16], 2) if cycle and q[16] is not None else None,
                 "prs": prs},
        "dora": json.loads((ROOT / "docs/ops/dora-metrics.json").read_text(encoding="utf-8")),
        "budget": {**BUDGET, "hours_fact": hours_fact,
                   "earned_value_kzt": round(BUDGET["labor_plan_kzt"] * len(done) / len(planned)) if planned else None,
                   "server_spent_kzt": 0, "server_note": "сервер пилота не арендован (D-01: развёртывание проверено в Docker, VPS не арендован) — расходов 0 ₸"},
        "risks": risks(),
        "dependencies": dependencies(),
    }
    out = ROOT / a.out
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps({k: data[k] for k in ("as_of", "scope")} | {"flow": {k: v for k, v in data["flow"].items() if k != "prs"}},
                     ensure_ascii=False))


if __name__ == "__main__":
    main()
