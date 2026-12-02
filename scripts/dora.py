"""ЛЗ 10. Четыре метрики DORA по данным GitHub API.

Определения проекта:
- развёртывание = тег вида v* (релиз на стенд по release-плану);
- изменение = PR, слитый в main;
- lead time for changes = от первого коммита PR до ближайшего следующего тега;
- неудачное развёртывание = за тегом в течение 48 ч следует тег-исправление (vX.Y.Z+1) или PR с меткой hotfix;
- время восстановления = от неудачного тега до тега-исправления.

Запуск: GITHUB_TOKEN=... python3 scripts/dora.py nurs2006/skillhub-lms --days 30
Токен: fine-grained, только чтение (Contents, Pull requests) — хранить в переменной окружения / секретах, не в коде.
"""
import argparse
import datetime as dt
import json
import os
import urllib.request

API = "https://api.github.com"


def get(path):
    req = urllib.request.Request(API + path, headers={"Accept": "application/vnd.github+json"})
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("repo")
    ap.add_argument("--days", type=int, default=30)
    a = ap.parse_args()
    since = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=a.days)

    tags = []
    for t in get(f"/repos/{a.repo}/tags?per_page=100"):
        if not t["name"].startswith("v"):
            continue
        c = get(f"/repos/{a.repo}/commits/{t['commit']['sha']}")
        tags.append((ts(c["commit"]["committer"]["date"]), t["name"]))
    tags.sort()
    deploys = [t for t in tags if t[0] >= since]

    prs = [
        p for p in get(f"/repos/{a.repo}/pulls?state=closed&base=main&per_page=100")
        if p.get("merged_at") and ts(p["merged_at"]) >= since
    ]
    lead = []
    for p in prs:
        first = get(f"/repos/{a.repo}/pulls/{p['number']}/commits?per_page=1")
        start = ts(first[0]["commit"]["author"]["date"]) if first else ts(p["created_at"])
        nxt = next((t for t in tags if t[0] >= ts(p["merged_at"])), None)
        if nxt:
            lead.append((nxt[0] - start).total_seconds() / 3600)

    failed, restore = 0, []
    for (t1, n1), (t2, n2) in zip(tags, tags[1:]):
        if t1 >= since and (t2 - t1) <= dt.timedelta(hours=48):
            failed += 1
            restore.append((t2 - t1).total_seconds() / 3600)

    weeks = a.days / 7
    print(json.dumps({
        "period_days": a.days,
        "deployments": len(deploys),
        "deploy_frequency_per_week": round(len(deploys) / weeks, 2),
        "merged_prs": len(prs),
        "lead_time_hours_median": round(sorted(lead)[len(lead) // 2], 1) if lead else None,
        "change_failure_rate": round(failed / len(deploys), 2) if deploys else None,
        "time_to_restore_hours_median": round(sorted(restore)[len(restore) // 2], 1) if restore else None,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
