"""ЛЗ 6. Вероятностный прогноз сроков методом Монте-Карло.

Запуск:  python3 notebooks/monte_carlo.py  [--remaining 16] [--start 2026-11-09]
Данные:  data/throughput.csv (источник указан в шапке файла).
Результат: docs/plan/img/mc_hist.png, docs/plan/img/mc_cdf.png, docs/plan/forecast-results.json
"""
import argparse
import csv
import datetime as dt
import json
import os
import statistics

import numpy as np

SEED = 2026  # фиксированное зерно — результат воспроизводим
RUNS = 10_000


def load_throughput(path="data/throughput.csv"):
    with open(path, encoding="utf-8") as f:
        rows = [r for r in f if not r.startswith("#")]
    return [int(r["items_done"]) for r in csv.DictReader(rows)]


def simulate(history, remaining, runs=RUNS, seed=SEED, max_weeks=520):
    rng = np.random.default_rng(seed)
    hist = np.array(history)
    weeks = np.empty(runs, dtype=int)
    for i in range(runs):
        done, w = 0, 0
        while done < remaining and w < max_weeks:
            done += hist[rng.integers(len(hist))]
            w += 1
        weeks[i] = w
    return weeks


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--remaining", type=int, default=16, help="элементов в бэклоге (N)")
    ap.add_argument("--start", default="2026-11-09", help="дата прогноза (понедельник)")
    args = ap.parse_args()

    hist = load_throughput()
    start = dt.date.fromisoformat(args.start)
    weeks = simulate(hist, args.remaining)
    pct = {p: int(np.percentile(weeks, p, method="higher")) for p in (50, 70, 85, 95)}
    naive = args.remaining / statistics.mean(hist)
    best = args.remaining / max(hist)

    result = {
        "source": "data/throughput.csv",
        "weeks_in_history": len(hist),
        "mean": round(statistics.mean(hist), 2),
        "median": statistics.median(hist),
        "min": min(hist),
        "max": max(hist),
        "zero_weeks": hist.count(0),
        "remaining_items": args.remaining,
        "runs": RUNS,
        "seed": SEED,
        "forecast_start": args.start,
        "percentiles_weeks": pct,
        "percentiles_dates": {p: str(start + dt.timedelta(weeks=w)) for p, w in pct.items()},
        "naive_mean_weeks": round(naive, 1),
        "best_week_weeks": round(best, 1),
    }
    os.makedirs("docs/plan/img", exist_ok=True)
    with open("docs/plan/forecast-results.json", "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(json.dumps(result, ensure_ascii=False, indent=2))

    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    bins = np.arange(weeks.min(), weeks.max() + 2) - 0.5
    plt.figure(figsize=(8, 4.5))
    plt.hist(weeks, bins=bins, color="#16a34a", edgecolor="white")
    plt.xlabel("Недель до завершения N элементов")
    plt.ylabel("Число прогонов")
    plt.title(f"Монте-Карло: {RUNS} прогонов, N = {args.remaining}")
    plt.tight_layout()
    plt.savefig("docs/plan/img/mc_hist.png", dpi=150)

    xs = np.sort(weeks)
    ys = np.arange(1, len(xs) + 1) / len(xs) * 100
    plt.figure(figsize=(8, 4.5))
    plt.plot(xs, ys, color="#16a34a", lw=2)
    for p, w in pct.items():
        plt.axhline(p, color="#94a3b8", lw=0.6, ls="--")
        plt.annotate(f"P{p}: {w} нед", (w, p), textcoords="offset points", xytext=(6, -12), fontsize=9)
    plt.xlabel("Недель")
    plt.ylabel("Вероятность завершить не позже, %")
    plt.title("Кумулятивная кривая")
    plt.grid(alpha=0.3)
    plt.tight_layout()
    plt.savefig("docs/plan/img/mc_cdf.png", dpi=150)


if __name__ == "__main__":
    main()
