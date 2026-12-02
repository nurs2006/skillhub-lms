"""Собирает и выполняет notebooks/monte_carlo.ipynb (ЛЗ 6). Запуск из корня: python3 scripts/docs/build_notebook.py"""
import nbformat as nbf
from nbconvert.preprocessors import ExecutePreprocessor

md, code = nbf.v4.new_markdown_cell, nbf.v4.new_code_cell
cells = [
    md("# ЛЗ 6. Вероятностный прогноз сроков — Монте-Карло\n\n"
       "**Проект:** SkillHub for Teams · **Данные:** `data/throughput.csv` — PR, слитые людьми (без ботов) в открытом репозитории "
       "`nodejs/docker-node`, 78 недель (02.06.2025–29.11.2026), выгрузка через GitHub API 02.12.2026.\n\n"
       "Своей истории темпа у команды на неделе 6 нет (2 недели — мало), поэтому взят темп небольшой команды сопровождающих. "
       "Это **не наша команда** — главное ограничение прогноза. Зерно генератора зафиксировано: результат воспроизводится."),
    code("import sys, datetime as dt, statistics\nimport numpy as np\nimport matplotlib.pyplot as plt\n"
         "sys.path.insert(0, 'notebooks')\nfrom monte_carlo import load_throughput, simulate, SEED, RUNS\n"
         "hist = load_throughput('data/throughput.csv')\n"
         "print(f'недель: {len(hist)}, среднее {statistics.mean(hist):.2f}, медиана {statistics.median(hist)}, '\n"
         "      f'мин {min(hist)}, макс {max(hist)}, нулевых недель {hist.count(0)} ({hist.count(0)/len(hist):.0%})')\n"
         "print('зерно', SEED, 'прогонов', RUNS)"),
    md("Нулевые недели **не выбрасываются**: сессия, праздники и болезни будут и у нас — именно они отличают прогноз от оптимистичной оценки."),
    code("plt.figure(figsize=(9, 3))\nplt.bar(range(len(hist)), hist, color='#16a34a')\n"
         "plt.title('Исторический темп: элементов в неделю'); plt.xlabel('неделя'); plt.ylabel('элементов'); plt.show()"),
    md("## 1. Прогноз на неделе 6 (старт 09.11.2026, весь бэклог N = 16)"),
    code("def forecast(n, start):\n    w = simulate(hist, n)\n    pct = {p: int(np.percentile(w, p, method='higher')) for p in (50, 70, 85, 95)}\n"
         "    for p, wk in pct.items():\n        print(f'P{p}: {wk} нед → {start + dt.timedelta(weeks=wk):%d.%m.%Y}')\n    return w, pct\n\n"
         "w16, p16 = forecast(16, dt.date(2026, 11, 9))"),
    code("fig, ax = plt.subplots(1, 2, figsize=(12, 4))\nbins = np.arange(w16.min(), w16.max() + 2) - 0.5\n"
         "ax[0].hist(w16, bins=bins, color='#16a34a', edgecolor='white'); ax[0].set_title('Гистограмма (N = 16)'); ax[0].set_xlabel('недель')\n"
         "xs = np.sort(w16); ys = np.arange(1, len(xs) + 1) / len(xs) * 100\n"
         "ax[1].plot(xs, ys, color='#16a34a', lw=2); ax[1].set_title('Кумулятивная кривая'); ax[1].set_xlabel('недель'); ax[1].set_ylabel('вероятность, %')\n"
         "for p, wk in p16.items():\n    ax[1].axhline(p, ls='--', lw=0.6, color='#94a3b8'); ax[1].annotate(f'P{p}: {wk}', (wk, p), xytext=(5, -12), textcoords='offset points')\n"
         "ax[1].grid(alpha=.3); plt.tight_layout(); plt.show()"),
    md("## 2. Детерминированные оценки для сравнения"),
    code("print(f'«Делим на среднее»: {16 / statistics.mean(hist):.1f} нед — близко к P50, но без вероятности')\n"
         "print(f'«Лучшая неделя» ({max(hist)} элементов): {16 / max(hist):.1f} нед — так выглядит оптимистичный план')\n"
         "print(f'Доля прогонов дольше «среднего» плана: {(w16 > 16 / statistics.mean(hist)).mean():.0%}')"),
    md("Оценка команды в story points — из покера планирования (`docs/plan/planning-poker.md`). "
       "Расхождение объясняется тремя причинами: берут лучшую наблюдавшуюся скорость вместо типичной; из рассуждения выпадают плохие недели (здесь 42 % нулевых); деление на среднее не отвечает на вопрос «с какой вероятностью»."),
    md("## 3. Обновлённый прогноз (старт Спринта 1 — 07.12.2026)\n\n"
       "После интервью и Gate 3 в бэклоге открыты 6 MVP-историй: US-11, US-14, US-16, US-18, US-19, US-20. "
       "С задачами по интервью с наставником (#31), сбору FAQ (#32) и Could-историей US-13 — 9 элементов."),
    code("w6, p6 = forecast(6, dt.date(2026, 12, 7))\nprint()\nw9, p9 = forecast(9, dt.date(2026, 12, 7))\n"
         "deadline = dt.date(2026, 12, 21)  # начало защиты\nweeks = (deadline - dt.date(2026, 12, 7)).days // 7\n"
         "print(f'\\nВероятность закрыть 6 MVP-историй за {weeks} недели (к {deadline:%d.%m}): {(w6 <= weeks).mean():.0%}')"),
    md("## Вывод для заказчика\nСрок называем **диапазоном с вероятностью**, а не одной датой. Слайд — `docs/plan/forecast-slide.png`. "
       "Что может изменить прогноз: реальный темп нашей команды (с ИИ-ассистентом он оказался выше исторического), снятие внешних зависимостей D-01…D-06, сокращение объёма по списку из WBS."),
]
nb = nbf.v4.new_notebook(cells=cells, metadata={"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"}})
ExecutePreprocessor(timeout=300, kernel_name="python3").preprocess(nb, {"metadata": {"path": "."}})
nbf.write(nb, "notebooks/monte_carlo.ipynb")
for c in nb.cells:
    if c.cell_type == "code":
        for o in c.get("outputs", []):
            if o.get("name") == "stdout":
                print(o["text"].rstrip())
