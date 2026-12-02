"""ЛЗ 9. Метрики потока по выгрузке доски GitHub Projects.

Вход — CSV с колонками: id, title, status, ready_at, started_at, done_at (даты ISO; пусто — ещё не было).
Выгрузка: Projects → «…» → Export view data → добавить поля дат (или вести их вручную в полях доски).

Запуск: python3 scripts/flow_metrics.py board.csv --from 2026-11-10 --to 2026-11-23 [--cfd docs/process/img/cfd.png]
Считает: throughput, время цикла (start → done), время выполнения (ready → done), средний WIP,
проверку законом Литтла (WIP ≈ throughput/день × время цикла) и строит CFD.
"""
import argparse
import csv
import math
import datetime as dt
import statistics


def d(s):
    return dt.date.fromisoformat(s[:10]) if s else None


def load(path):
    with open(path, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        for k in ("ready_at", "started_at", "done_at"):
            r[k] = d(r.get(k, ""))
    return rows


def metrics(rows, start, end):
    days = [start + dt.timedelta(n) for n in range((end - start).days + 1)]
    done = [r for r in rows if r["done_at"] and start <= r["done_at"] <= end]
    cycle = [(r["done_at"] - r["started_at"]).days + 1 for r in done if r["started_at"]]
    lead = [(r["done_at"] - r["ready_at"]).days + 1 for r in done if r["ready_at"]]
    wip_daily = [
        sum(1 for r in rows if r["started_at"] and r["started_at"] <= day and (not r["done_at"] or r["done_at"] > day))
        for day in days
    ]
    thr_per_day = len(done) / len(days)
    avg_wip = statistics.mean(wip_daily)
    avg_cycle = statistics.mean(cycle) if cycle else 0
    return {
        "period_days": len(days),
        "throughput": len(done),
        "cycle_time_avg_days": round(avg_cycle, 1),
        "cycle_time_p85_days": sorted(cycle)[math.ceil(0.85 * len(cycle)) - 1] if cycle else None,
        "lead_time_avg_days": round(statistics.mean(lead), 1) if lead else None,
        "avg_wip": round(avg_wip, 2),
        "little_predicted_wip": round(thr_per_day * avg_cycle, 2),
        "days": days,
        "wip_daily": wip_daily,
    }


def cfd(rows, days, path):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    def count(pred):
        return [sum(1 for r in rows if pred(r, day)) for day in days]

    done = count(lambda r, day: r["done_at"] and r["done_at"] <= day)
    prog = count(lambda r, day: r["started_at"] and r["started_at"] <= day and not (r["done_at"] and r["done_at"] <= day))
    ready = count(lambda r, day: r["ready_at"] and r["ready_at"] <= day and not (r["started_at"] and r["started_at"] <= day))
    plt.figure(figsize=(8, 4.5))
    plt.stackplot(days, done, prog, ready, labels=["Done", "In progress / Review", "Ready"],
                  colors=["#16a34a", "#f59e0b", "#94a3b8"])
    plt.legend(loc="upper left")
    plt.title("Кумулятивная диаграмма потока")
    plt.tight_layout()
    plt.savefig(path, dpi=150)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("--from", dest="start", required=True)
    ap.add_argument("--to", dest="end", required=True)
    ap.add_argument("--cfd")
    a = ap.parse_args()
    rows = load(a.csv)
    m = metrics(rows, d(a.start), d(a.end))
    for k, v in m.items():
        if k not in ("days", "wip_daily"):
            print(f"{k}: {v}")
    if a.cfd:
        cfd(rows, m["days"], a.cfd)
        print("CFD:", a.cfd)
