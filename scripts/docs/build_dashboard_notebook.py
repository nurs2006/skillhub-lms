"""ЛЗ 14. Собирает notebooks/project_dashboard.ipynb (дашборд проекта) и выполняет его.

Запуск (из корня репозитория):
  GITHUB_TOKEN=... python3 scripts/dashboard_data.py        # обновить срез данных
  python3 scripts/docs/build_dashboard_notebook.py           # собрать и выполнить ноутбук, обновить PNG
"""
import nbformat as nbf
from nbconvert.preprocessors import ExecutePreprocessor

md, code = nbf.v4.new_markdown_cell, nbf.v4.new_code_cell
cells = [
    md("# Дашборд проекта SkillHub for Teams (ЛЗ 14)\n\n"
       "Срез данных — `docs/portfolio/dashboard/data.json`, его собирает `scripts/dashboard_data.py` из GitHub API и документов "
       "проекта (устав, RAID, карта зависимостей, DORA). Ноутбук только рисует: каждое число прослеживается до источника.\n\n"
       "Обновить: `GITHUB_TOKEN=… python3 scripts/dashboard_data.py && python3 scripts/docs/build_dashboard_notebook.py`."),
    code("import json, sys\nimport pandas as pd\nimport matplotlib.pyplot as plt\nsys.path.insert(0, '../scripts')\n"
         "import dashboard_plots as dp\n%matplotlib inline\n"
         "data = json.load(open('../docs/portfolio/dashboard/data.json', encoding='utf-8'))\n"
         "print('Срез на', data['as_of'], '· репозиторий', data['repo'])"),
    md("## 1. Ключевые числа"),
    code("fig, ax = plt.subplots(figsize=(16, 1.6)); dp.tiles(ax, data); plt.show()"),
    md("## 2. Прогресс по вехам"),
    code("fig, ax = plt.subplots(figsize=(10, 3.6)); dp.milestones(ax, data); plt.show()\n"
         "pd.DataFrame(data['milestones'])[['id', 'name', 'plan', 'fact', 'status', 'evidence']]"),
    code("fig, ax = plt.subplots(figsize=(10, 3.4)); dp.scope_by_epic(ax, data); plt.show()\n"
         "s = pd.DataFrame(data['stories'])\n"
         "s[s.state == 'open'][['number', 'title', 'priority', 'epic']]"),
    md("## 3. Метрики потока"),
    code("fig, axs = plt.subplots(1, 2, figsize=(15, 3.6)); dp.throughput(axs[0], data); dp.cycle_time(axs[1], data); plt.show()\n"
         "pd.DataFrame(data['flow']['prs'])[['number', 'title', 'first_commit_at', 'merged_at', 'cycle_h', 'review_h']]"),
    md("## 4. DORA"),
    code("d = data['dora']\npd.DataFrame([\n"
         " ['Частота развёртываний', f\"{d['releases']} релиз, {d['deploys_per_week']}/нед\", d['levels']['deployment_frequency']],\n"
         " ['Время внесения изменений', f\"{d['lead_time_hours_median']} ч (медиана)\", d['levels']['lead_time']],\n"
         " ['Доля неудачных изменений', f\"{d['main_ci_failed']} из {d['main_ci_runs']} = {d['change_failure_rate']:.1%}\", d['levels']['change_failure_rate']],\n"
         " ['Время восстановления', f\"{d['time_to_restore_hours_median']} ч (медиана)\", d['levels']['time_to_restore']],\n"
         "], columns=['Метрика', 'Значение', 'Уровень (DORA 2023)'])"),
    md("## 5. Бюджет и расходы"),
    code("fig, ax = plt.subplots(figsize=(10, 2.8)); dp.budget(ax, data); plt.show()\n"
         "{k: v for k, v in data['budget'].items()}"),
    md("## 6. Топ-риски и зависимости"),
    code("r = pd.DataFrame(data['risks'])\nr[~r.status.str.startswith('закрыт')].sort_values('emv_h', ascending=False)"
         "[['id', 'text', 'p', 'impact_h', 'emv_h', 'owner', 'trigger', 'status']].head(8)"),
    code("pd.DataFrame(data['dependencies'])[['id', 'what', 'from', 'confirm_by', 'plan_b', 'status']]"),
    md("## 7. Одностраничная сводка для отчёта"),
    code("dp.render_page(data, '../docs/portfolio/img/dashboard.png')\nprint('сохранено: docs/portfolio/img/dashboard.png')"),
    md("## Что видно на дашборде (04.12.2026)\n\n"
       "- **Объём:** закрыто 17 из 20 историй MVP + Should; открыты три MVP — публикация курса без программиста (US-11), ежедневная копия (US-14) "
       "и runbook (US-16). Код и документы для них готовы; не хватает приёмки на стороне заказчика: хронометража публикации, "
       "учений на сервере пилота (D-01) и проверки runbook новым администратором.\n"
       "- **Вехи:** M3 сдвинулась на 2 дня; **M4 (07.12) под угрозой** — локальные проверки пройдены, но нет сервера пилота и UAT с заказчиком; "
       "**M5 — релиз v1.0.0 выпущен 04.12, досрочно**.\n"
       "- **Поток:** 14 PR слиты 02–04.12 — до переноса работы в GitHub изменения шли прямыми коммитами, поэтому история потока короткая. "
       "Время цикла PR — медиана 0,61 ч, p85 ≈ 9 ч (PR ждали одобрения второго участника): работа велась короткими сессиями с ИИ-ассистентом. "
       "Для прогноза эта медиана непригодна — см. Монте-Карло на заимствованной истории (docs/plan/forecast.md).\n"
       "- **DORA:** время изменений (0,6 ч) и восстановления (0,58 ч) — elite; доля неудачных изменений 12,5 % (4 из 32, все до защиты ветки main) — medium; "
       "частота релизов — medium (2 релиза: v0.9.0 и v1.0.0).\n"
       "- **Бюджет:** освоено ≈ 755 тыс ₸ из 889 тыс ₸ по закрытым историям; **факт трудозатрат неизвестен — журнал времени не вёлся**. "
       "Поэтому CPI посчитать нельзя; с этой недели время пишется в `data/timesheet.csv`. На сервер потрачено 0 ₸.\n"
       "- **Риски и зависимости:** главные риски — заказчик недоступен (R-01) и выбор Moodle (R-06); "
       "ни одна из 6 внешних зависимостей не получена, по двум (D-01, D-02) работает план Б."),
]
nb = nbf.v4.new_notebook(cells=cells, metadata={"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"}})
ExecutePreprocessor(timeout=300, kernel_name="python3").preprocess(nb, {"metadata": {"path": "notebooks"}})
nbf.write(nb, "notebooks/project_dashboard.ipynb")
print("notebooks/project_dashboard.ipynb, docs/portfolio/img/dashboard.png")
