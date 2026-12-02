"""ЛЗ 10. Дашборд DORA по реальным данным репозитория (GitHub REST API) → PNG + JSON.

Определения проекта (записаны до расчёта, docs/ops/release-plan.md):
- Частота развёртываний — релизы (теги vX.Y.Z → образ в GHCR). Пока релизов мало, дополнительно
  показывается частота интеграции в main (слитые PR и прямые push в main).
- Время внесения изменений (lead time) — от первого коммита PR до слияния в main (медиана).
- Доля неудачных изменений — доля push в main, на которых CI упал.
- Время восстановления — от упавшего прогона CI на main до следующего зелёного (медиана).

Запуск: python3 scripts/dora_dashboard.py [--since 2026-11-01] → docs/ops/dora-dashboard.png, docs/ops/dora-metrics.json
"""
import argparse
import datetime as dt
import json
import statistics
import subprocess

REPO = "nurs2006/skillhub-lms"


def gh(path):
    out = subprocess.run(["gh", "api", path, "--paginate"], capture_output=True, text=True, check=True).stdout
    return json.loads(out.replace("][", ",").replace("}{", "},{")) if out.strip().startswith("[") else json.loads(out)


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def level(metric, value):
    """Пороги — Accelerate State of DevOps Report 2023 (elite / high / medium / low)."""
    if value is None:
        return "нет данных"
    if metric == "deploys_per_week":
        return "elite" if value >= 7 else "high" if value >= 1 else "medium" if value >= 0.25 else "low"
    if metric == "lead_time_hours":
        return "elite" if value < 24 else "high" if value < 168 else "medium" if value < 720 else "low"
    if metric == "change_failure_rate":
        return "elite" if value <= 0.05 else "high" if value <= 0.10 else "medium" if value <= 0.15 else "low"
    if metric == "time_to_restore_hours":
        return "elite" if value < 1 else "high" if value < 24 else "medium" if value < 168 else "low"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--since", default="2026-11-01")
    a = ap.parse_args()
    since = dt.datetime.fromisoformat(a.since).replace(tzinfo=dt.timezone.utc)
    now = dt.datetime.now(dt.timezone.utc)
    weeks = max((now - since).days / 7, 1 / 7)

    # 1. Релизы и интеграции в main
    tags = gh(f"repos/{REPO}/releases?per_page=100")
    releases = sorted(ts(r["published_at"]) for r in tags if r.get("published_at") and ts(r["published_at"]) >= since)
    pulls = [p for p in gh(f"repos/{REPO}/pulls?state=closed&base=main&per_page=100") if p.get("merged_at") and ts(p["merged_at"]) >= since]
    runs = [r for r in gh(f"repos/{REPO}/actions/runs?branch=main&event=push&per_page=100")["workflow_runs"]
            if r["name"] == "CI" and r["status"] == "completed" and ts(r["created_at"]) >= since]
    runs.sort(key=lambda r: r["created_at"])

    # 2. Lead time: первый коммит PR → слияние
    lead = []
    for p in pulls:
        commits = gh(f"repos/{REPO}/pulls/{p['number']}/commits?per_page=100")
        first = min(ts(c["commit"]["author"]["date"]) for c in commits)
        lead.append((ts(p["merged_at"]) - first).total_seconds() / 3600)

    # 3. Доля неудачных изменений и время восстановления — по CI на main
    failed = [r for r in runs if r["conclusion"] == "failure"]
    restore, red_since = [], None
    for r in runs:
        if r["conclusion"] == "failure" and red_since is None:
            red_since = ts(r["created_at"])
        elif r["conclusion"] == "success" and red_since is not None:
            restore.append((ts(r["updated_at"]) - red_since).total_seconds() / 3600)
            red_since = None

    m = {
        "period": f"{since.date()} — {now.date()}",
        "weeks": round(weeks, 1),
        "releases": len(releases),
        "deploys_per_week": round(len(releases) / weeks, 2),
        "main_integrations": len(runs),
        "main_integrations_per_week": round(len(runs) / weeks, 1),
        "merged_prs": len(pulls),
        "lead_time_hours_median": round(statistics.median(lead), 1) if lead else None,
        "change_failure_rate": round(len(failed) / len(runs), 3) if runs else None,
        "main_ci_runs": len(runs),
        "main_ci_failed": len(failed),
        "time_to_restore_hours_median": round(statistics.median(restore), 2) if restore else None,
        "hours_main_red_total": round(sum(restore), 2),
        "exported_at": now.isoformat(timespec="seconds"),
    }
    m["levels"] = {
        "deployment_frequency": level("deploys_per_week", m["deploys_per_week"]),
        "lead_time": level("lead_time_hours", m["lead_time_hours_median"]),
        "change_failure_rate": level("change_failure_rate", m["change_failure_rate"]),
        "time_to_restore": level("time_to_restore_hours", m["time_to_restore_hours_median"]),
    }
    json.dump(m, open("docs/ops/dora-metrics.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps(m, ensure_ascii=False, indent=1))

    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    fig, ax = plt.subplots(2, 2, figsize=(12, 7))
    days = [(since + dt.timedelta(d)).date() for d in range((now - since).days + 1)]
    ax[0][0].bar(days, [sum(1 for r in runs if ts(r["created_at"]).date() == d) for d in days], color="#94a3b8", label="интеграции в main")
    for rdt in releases:
        ax[0][0].axvline(rdt.date(), color="#16a34a", lw=2)
    ax[0][0].set_title(f"Частота: релизов {m['releases']} ({m['levels']['deployment_frequency']}), "
                       f"интеграций в main {m['main_integrations_per_week']}/нед")
    ax[0][0].tick_params(axis="x", rotation=45)
    ax[0][1].hist(lead or [0], bins=10, color="#2563eb")
    ax[0][1].set_title(f"Lead time PR → main: медиана {m['lead_time_hours_median']} ч ({m['levels']['lead_time']})")
    ax[0][1].set_xlabel("часов")
    colors = ["#dc2626" if r["conclusion"] == "failure" else "#16a34a" for r in runs]
    ax[1][0].scatter([ts(r["created_at"]) for r in runs], [1] * len(runs), c=colors, s=60)
    ax[1][0].set_yticks([])
    ax[1][0].set_title(f"Доля неудачных изменений: {m['main_ci_failed']}/{m['main_ci_runs']} = "
                       f"{(m['change_failure_rate'] or 0):.0%} ({m['levels']['change_failure_rate']})")
    ax[1][0].tick_params(axis="x", rotation=45)
    ax[1][1].bar(range(len(restore)), restore or [0], color="#f59e0b")
    ax[1][1].set_title(f"Время восстановления main: медиана {m['time_to_restore_hours_median']} ч ({m['levels']['time_to_restore']})")
    ax[1][1].set_xlabel("инцидент (красный main)")
    ax[1][1].set_ylabel("часов")
    fig.suptitle(f"DORA — SkillHub for Teams, {m['period']} (данные GitHub API)")
    fig.tight_layout()
    fig.savefig("docs/ops/dora-dashboard.png", dpi=130)


if __name__ == "__main__":
    main()
