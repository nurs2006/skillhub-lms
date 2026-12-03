"""ЛЗ 14. Графики дашборда проекта (matplotlib). Каждая панель — отдельная функция: ноутбук рисует их по одной,
render_page() собирает одностраничную сводку для отчёта (docs/portfolio/img/dashboard.png).

Цвета — эталонная палитра (blue #257de0 — данные/факт, серый — остаток/план), статусы — зарезервированные
цвета good/warning/critical и всегда с текстовой подписью: смысл не передаётся одним цветом.
"""
import datetime as dt
import textwrap

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.patches import FancyBboxPatch  # noqa: E402

BLUE = "#257de0"
GREY = "#c9cdd2"
TEXT = "#191919"
TEXT2 = "#666666"
GRID = "#e6e6e6"
STATUS = {"good": "#0aac23", "warning": "#fbb315", "serious": "#f18a59", "critical": "#dc3c3d", "neutral": "#9aa0a6"}
MS_STATUS = {"done": ("good", "выполнено"), "at_risk": ("warning", "под угрозой"), "planned": ("neutral", "в плане")}

plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9, "axes.edgecolor": GRID, "axes.labelcolor": TEXT2,
                     "xtick.color": TEXT2, "ytick.color": TEXT2, "axes.titlesize": 10.5, "axes.titleweight": "bold",
                     "axes.titlelocation": "left", "axes.titlecolor": TEXT})


def d(s):
    return dt.date.fromisoformat(s[:10])


def _clean(ax, grid_axis="x"):
    for side in ("top", "right", "left"):
        ax.spines[side].set_visible(False)
    ax.grid(axis=grid_axis, color=GRID, lw=0.8)
    ax.set_axisbelow(True)
    ax.tick_params(length=0)


def tiles(ax, data):
    """Строка ключевых чисел: объём, MVP, DORA, освоенный объём."""
    ax.axis("off")
    s, dora, b = data["scope"], data["dora"], data["budget"]
    lv = dora["levels"]
    items = [
        ("Истории MVP + Should", f"{s['done_stories']} / {s['planned_stories']}", f"MVP {s['mvp_done']} / {s['mvp_total']}"),
        ("Частота релизов", f"{dora['releases']} релиз", f"{dora['deploys_per_week']}/нед · {lv['deployment_frequency']}".replace(".", ",")),
        ("Время внесения изменений", f"{dora['lead_time_hours_median']} ч".replace(".", ","), f"медиана · {lv['lead_time']}"),
        ("Доля неудачных изменений", f"{dora['change_failure_rate']:.0%}".replace(".", ","),
         f"{dora['main_ci_failed']} из {dora['main_ci_runs']} · {lv['change_failure_rate']}"),
        ("Время восстановления", f"{dora['time_to_restore_hours_median']} ч".replace(".", ","),
         f"медиана · {lv['time_to_restore']}"),
        ("Освоенный объём (EV)", f"{b['earned_value_kzt'] / 1000:.0f} тыс ₸", f"из {b['labor_plan_kzt'] / 1000:.0f} тыс ₸ плана"),
    ]
    w = 1 / len(items)
    for i, (label, value, sub) in enumerate(items):
        x = i * w
        ax.add_patch(FancyBboxPatch((x + 0.006, 0.05), w - 0.012, 0.9, boxstyle="round,pad=0,rounding_size=0.04",
                                    fc="#f6f7f9", ec="none", transform=ax.transAxes))
        ax.text(x + 0.02, 0.74, label, color=TEXT2, fontsize=8.5, transform=ax.transAxes)
        ax.text(x + 0.02, 0.38, value, color=TEXT, fontsize=17, fontweight="bold", transform=ax.transAxes)
        ax.text(x + 0.02, 0.14, sub, color=TEXT2, fontsize=8, transform=ax.transAxes)


def milestones(ax, data):
    """Вехи: план (полый ромб) и факт (закрашенный круг), линия «сегодня»; статус — цветом И подписью."""
    ms = data["milestones"]
    today = d(data["as_of"])
    for i, m in enumerate(ms):
        y = len(ms) - 1 - i
        key, label = MS_STATUS[m["status"]]
        ax.scatter(d(m["plan"]), y, marker="D", s=46, facecolor="white", edgecolor=TEXT2, lw=1.4, zorder=3)
        if m["fact"]:
            ax.plot([d(m["plan"]), d(m["fact"])], [y, y], color=TEXT2, lw=1, zorder=2)
            ax.scatter(d(m["fact"]), y, s=60, color=BLUE, edgecolor="white", lw=2, zorder=4)
        right = max(d(m["plan"]), d(m["fact"])) if m["fact"] else d(m["plan"])
        ax.text(right + dt.timedelta(days=2.5), y, f"● {label}", color=STATUS[key], va="center", fontsize=8.5,
                fontweight="bold")
    ax.axvline(today, color=TEXT, lw=1, ls=(0, (2, 2)))
    ax.text(today, len(ms) - 0.35, f" сегодня {today:%d.%m}", fontsize=8, color=TEXT)
    ax.set_yticks(range(len(ms)), [f"{m['id']} {m['short']}" for m in ms][::-1])
    ax.set_xlim(dt.date(2026, 10, 10), dt.date(2027, 1, 5))
    ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%d.%m"))
    ax.set_ylim(-0.6, len(ms) - 0.2)
    _clean(ax)
    ax.set_title("Вехи: ◇ план, ● факт")


def scope_by_epic(ax, data):
    """Прогресс по эпикам: закрыто (синий) и осталось (серый), 2 px зазор между сегментами."""
    epics = {}
    for s in data["stories"]:
        if s["state_reason"] == "not_planned" or s["priority"] not in ("MVP", "Should") or not s["epic"]:
            continue
        e = epics.setdefault(s["epic"], [0, 0])
        e[0 if s["state"] == "closed" else 1] += 1
    names = sorted(epics, key=lambda k: -sum(epics[k]))
    for i, n in enumerate(names[::-1]):
        done, left = epics[n]
        ax.barh(i, done, color=BLUE, height=0.55, edgecolor="white", lw=2)
        ax.barh(i, left, left=done, color=GREY, height=0.55, edgecolor="white", lw=2)
        ax.text(done + left + 0.15, i, f"{done}/{done + left}", va="center", fontsize=8.5, color=TEXT)
    ax.set_yticks(range(len(names)), names[::-1])
    ax.set_xlim(0, max(sum(v) for v in epics.values()) + 1.2)
    ax.set_xlabel("истории (MVP + Should)")
    _clean(ax)
    ax.set_title("Объём по эпикам (истории MVP + Should)")
    ax.legend(handles=[plt.Rectangle((0, 0), 1, 1, color=BLUE), plt.Rectangle((0, 0), 1, 1, color=GREY)],
              labels=["закрыто", "осталось"], frameon=False, loc="lower right", fontsize=8)


def throughput(ax, data):
    """Пропускная способность: слитые PR по дням (одна ось)."""
    days = {}
    for p in data["flow"]["prs"]:
        k = d(p["merged_at"])
        days[k] = days.get(k, 0) + 1
    xs = sorted(days)
    ax.bar(xs, [days[x] for x in xs], color=BLUE, width=0.7)
    for x in xs:
        ax.text(x, days[x] + 0.1, str(days[x]), ha="center", fontsize=8, color=TEXT)
    ax.set_xlim(xs[0] - dt.timedelta(days=1), xs[-1] + dt.timedelta(days=1))
    ax.xaxis.set_major_locator(matplotlib.dates.DayLocator())
    ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%d.%m"))
    ax.set_yticks([])
    _clean(ax, "y")
    f = data["flow"]
    ax.set_title(f"Поток: слито PR — {f['merged_prs']}, в работе (WIP) — {f['open_prs_wip']}")


def cycle_time(ax, data):
    """Время цикла PR: от первого коммита до слияния, медиана и p85 подписаны."""
    prs = data["flow"]["prs"]
    ax.scatter(range(len(prs)), [p["cycle_h"] for p in prs], s=64, color=BLUE, edgecolor="white", lw=2, zorder=3)
    f = data["flow"]
    for v, lab in ((f["cycle_time_h_median"], "медиана"), (f["cycle_time_h_p85"], "p85")):
        ax.axhline(v, color=TEXT2, lw=1, ls=(0, (3, 2)))
        ax.text(-0.45, v, f"{lab} {v:.2f} ч".replace(".", ","), va="bottom", ha="left", fontsize=8, color=TEXT2,
                bbox={"fc": "white", "ec": "none", "pad": 1})
    ax.set_xticks(range(len(prs)), [f"#{p['number']}" for p in prs], fontsize=7.5)
    ax.set_ylabel("часов")
    _clean(ax, "y")
    ax.set_title("Время цикла PR (первый коммит → main)")


def budget(ax, data):
    """Бюджет: план трудозатрат, освоенный объём по закрытым историям, факт — только из журнала времени."""
    b = data["budget"]
    plan = b["labor_plan_kzt"] / 1000
    reserve = b["hours_reserve"] * b["rate_kzt"] / 1000
    ev = b["earned_value_kzt"] / 1000
    ax.barh(2, plan, color=GREY, height=0.5)
    ax.barh(2, reserve, left=plan, color="white", edgecolor=TEXT2, hatch="///", height=0.5, lw=0.8)
    ax.text(plan + reserve + 15, 2, f"{plan:.0f} + резерв {reserve:.0f} тыс ₸ (200 + 30 ч)", va="center", fontsize=8.5)
    ax.barh(1, ev, color=BLUE, height=0.5)
    ax.text(ev + 15, 1, f"{ev:.0f} тыс ₸ = {data['scope']['done_stories']}/{data['scope']['planned_stories']} историй",
            va="center", fontsize=8.5)
    if b["hours_fact"] is None:
        ax.barh(0, plan, color="white", edgecolor=TEXT2, ls=(0, (3, 2)), height=0.5)
        ax.text(15, 0, "нет данных: журнал времени пуст (data/timesheet.csv)", va="center", fontsize=8.5, color=TEXT2)
    else:
        ac = b["hours_fact"] * b["rate_kzt"] / 1000
        ax.barh(0, ac, color=TEXT, height=0.5)
        ax.text(ac + 15, 0, f"{ac:.0f} тыс ₸ ({b['hours_fact']:.0f} ч)", va="center", fontsize=8.5)
    ax.set_yticks([2, 1, 0], ["План (BAC)", "Освоено (EV)", "Факт (AC)"])
    ax.set_xlim(0, plan + reserve + 520)
    ax.set_xlabel("тыс ₸ · сервер: план 14,45 тыс ₸/мес, потрачено 0 ₸ (VPS не арендован)")
    _clean(ax)
    ax.set_title("Бюджет трудозатрат")


def _table(ax, title, header, rows, widths, colors=None):
    ax.axis("off")
    ax.set_title(title)
    y, h = 0.93, 0.85 / (len(rows) + 1)
    xs = [sum(widths[:i]) for i in range(len(widths))]
    for x, t in zip(xs, header):
        ax.text(x, y, t, fontsize=8, color=TEXT2, fontweight="bold", transform=ax.transAxes, va="top")
    for r, row in enumerate(rows):
        yy = y - (r + 1) * h
        ax.plot([0, 1], [yy + h * 0.25, yy + h * 0.25], color=GRID, lw=0.8, transform=ax.transAxes)
        for c, (x, t) in enumerate(zip(xs, row)):
            col = colors[r] if colors and c == len(row) - 1 else TEXT
            ax.text(x, yy, t, fontsize=8, color=col, transform=ax.transAxes, va="top",
                    fontweight="bold" if colors and c == len(row) - 1 else "normal")


def top_risks(ax, data, n=5):
    open_ = [r for r in data["risks"] if not r["status"].startswith("закрыт")]
    top = sorted(open_, key=lambda r: -r["emv_h"])[:n]
    rows = [[r["id"], textwrap.shorten(r["text"].replace("Если ", ""), 58, placeholder="…"),
             f"{r['p']:g} × {r['impact_h']:g} = {r['emv_h']:g}".replace(".", ","), r["owner"],
             textwrap.shorten(r["status"], 16, placeholder="…")] for r in top]
    total = sum(r["emv_h"] for r in open_)
    _table(ax, f"Топ-{n} рисков по EMV (открытых {len(open_)}, EMV {total:.0f} ч ≈ {total * 4.444:.0f} тыс ₸)",
           ["ID", "Риск", "P × ч = EMV", "Владелец", "Статус"], rows, [0.07, 0.55, 0.15, 0.1, 0.13])


def dep_status(status):
    if status.startswith("✅"):
        return "good", "получено"
    if "план Б" in status or "план б" in status.lower():
        return "serious", "план Б"
    return "warning", "ждём"


def dependencies(ax, data):
    rows, cols = [], []
    for x in data["dependencies"]:
        key, label = dep_status(x["status"])
        rows.append([x["id"], textwrap.shorten(x["what"], 46, placeholder="…"), x["confirm_by"], f"● {label}"])
        cols.append(STATUS[key])
    _table(ax, "Внешние зависимости", ["ID", "Что", "Срок", "Статус"], rows, [0.08, 0.6, 0.15, 0.17], cols)


def render_page(data, path):
    fig = plt.figure(figsize=(16, 14.5), dpi=110)
    gs = fig.add_gridspec(5, 2, height_ratios=[0.42, 1.2, 1.0, 1.0, 1.1], hspace=0.5, wspace=0.2,
                          left=0.09, right=0.98, top=0.925, bottom=0.03)
    fig.suptitle(f"SkillHub for Teams — дашборд проекта на {d(data['as_of']):%d.%m.%Y}", x=0.02, ha="left",
                 fontsize=15, fontweight="bold", color=TEXT)
    fig.text(0.02, 0.945, "Источники: GitHub API (истории, PR, CI), DORA — scripts/dora_dashboard.py, риски — RAID, "
             "зависимости — карта зависимостей, бюджет — устав. Сборка: scripts/dashboard_data.py", fontsize=8.5, color=TEXT2)
    tiles(fig.add_subplot(gs[0, :]), data)
    milestones(fig.add_subplot(gs[1, 0]), data)
    scope_by_epic(fig.add_subplot(gs[1, 1]), data)
    throughput(fig.add_subplot(gs[2, 0]), data)
    cycle_time(fig.add_subplot(gs[2, 1]), data)
    budget(fig.add_subplot(gs[3, 0]), data)
    dependencies(fig.add_subplot(gs[3, 1]), data)
    top_risks(fig.add_subplot(gs[4, :]), data)
    fig.savefig(path, facecolor="white")
    plt.close(fig)
