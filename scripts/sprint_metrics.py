"""ЛЗ 9. Метрики спринта — выгружаются из GitHub, а не вводятся руками.

Для каждой задачи спринта берутся события из GitHub API:
  начало работы  = первый коммит PR, который закрывает задачу («Closes #N»),
  ревью           = создание PR,
  готово          = закрытие задачи (слияние PR).
Считает: throughput, cycle time (начало → готово; среднее и p85), lead time (создание задачи → готово),
средний WIP по дням, проверку законом Литтла, CFD (PNG) и узкое место (где копятся задачи).

Запуск: python3 scripts/sprint_metrics.py --issues 26 28 27 33 32 31 --from 2026-12-02 --to 2026-12-15 \
          --name "Спринт 1" --out docs/process/sprint-1
Нужен доступ к API репозитория (gh авторизован или GITHUB_TOKEN).
"""
import argparse
import datetime as dt
import json
import math
import os
import re
import statistics
import subprocess

REPO = "nurs2006/skillhub-lms"


def gh(path):
    out = subprocess.run(["gh", "api", path, "--paginate"], capture_output=True, text=True, check=True).stdout
    text = out.replace("][", ",")  # склейка страниц пагинации
    return json.loads(text)


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00")) if s else None


def collect(issues):
    pulls = gh(f"repos/{REPO}/pulls?state=all&per_page=100")
    rows = []
    for n in issues:
        issue = gh(f"repos/{REPO}/issues/{n}")
        prs = [p for p in pulls if re.search(rf"(?i)\b(closes|fixes|resolves)\s+#{n}\b", p.get("body") or "")]
        started = review = None
        if prs:
            review = min(ts(p["created_at"]) for p in prs)
            commits = []
            for p in prs:
                commits += [ts(c["commit"]["author"]["date"]) for c in gh(f"repos/{REPO}/pulls/{p['number']}/commits")]
            started = min(commits) if commits else review
        rows.append({"issue": n, "title": issue["title"], "created": ts(issue["created_at"]), "started": started,
                     "review": review, "done": ts(issue["closed_at"]) if issue["state"] == "closed" else None,
                     "prs": [p["number"] for p in prs]})
    return rows


def days(a, b):
    return (b - a).total_seconds() / 86400


def metrics(rows, start, end):
    t0 = dt.datetime.combine(start, dt.time(), dt.timezone.utc)
    t1 = dt.datetime.combine(end, dt.time(23, 59), dt.timezone.utc)
    done = [r for r in rows if r["done"] and t0 <= r["done"] <= t1]
    cycle = sorted(days(r["started"], r["done"]) for r in done if r["started"])
    lead = sorted(days(r["created"], r["done"]) for r in done)
    span = [start + dt.timedelta(d) for d in range((end - start).days + 1)]
    eod = lambda d: dt.datetime.combine(d, dt.time(23, 59), dt.timezone.utc)
    wip = [sum(1 for r in rows if r["started"] and r["started"] <= eod(d) and not (r["done"] and r["done"] <= eod(d))) for d in span]
    thr_day = len(done) / len(span)
    avg_cycle = statistics.mean(cycle) if cycle else 0
    return {
        "throughput": len(done),
        "cycle_avg_days": round(avg_cycle, 2),
        "cycle_p85_days": round(cycle[math.ceil(0.85 * len(cycle)) - 1], 2) if cycle else None,
        "lead_avg_days": round(statistics.mean(lead), 2) if lead else None,
        "wip_avg": round(statistics.mean(wip), 2),
        "little_wip_predicted": round(thr_day * avg_cycle, 2),
        "span": span, "wip": wip,
    }


def cfd(rows, span, path, title):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    eod = lambda d: dt.datetime.combine(d, dt.time(23, 59), dt.timezone.utc)
    def count(f):
        return [sum(1 for r in rows if f(r, eod(d))) for d in span]
    done = count(lambda r, t: r["done"] and r["done"] <= t)
    review = count(lambda r, t: r["review"] and r["review"] <= t and not (r["done"] and r["done"] <= t))
    prog = count(lambda r, t: r["started"] and r["started"] <= t and not (r["review"] and r["review"] <= t) and not (r["done"] and r["done"] <= t))
    ready = count(lambda r, t: not (r["started"] and r["started"] <= t) and not (r["done"] and r["done"] <= t))
    plt.figure(figsize=(9, 4.5))
    plt.stackplot(span, done, review, prog, ready, labels=["Done", "Review", "In progress", "Ready"],
                  colors=["#16a34a", "#a855f7", "#f59e0b", "#94a3b8"])
    plt.legend(loc="upper left"); plt.title(f"CFD — {title}"); plt.ylabel("задач"); plt.tight_layout(); plt.savefig(path, dpi=150)
    return {"Ready": ready[-1], "In progress": prog[-1], "Review": review[-1], "Done": done[-1]}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--issues", nargs="+", type=int, required=True)
    ap.add_argument("--from", dest="start", required=True)
    ap.add_argument("--to", dest="end", required=True)
    ap.add_argument("--name", default="Спринт")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    start, end = dt.date.fromisoformat(a.start), dt.date.fromisoformat(a.end)
    rows = collect(a.issues)
    m = metrics(rows, start, end)
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    last = cfd(rows, m["span"], a.out + "-cfd.png", a.name)
    report = {k: v for k, v in m.items() if k not in ("span", "wip")}
    report["final_columns"] = last
    report["exported_at"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    report["items"] = [{**r, **{k: (r[k].isoformat() if r[k] else None) for k in ("created", "started", "review", "done")}} for r in rows]
    json.dump(report, open(a.out + "-metrics.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in report.items() if k != "items"}, ensure_ascii=False, indent=1))
