# Документация проекта SkillHub for Teams (SH-T-2026)

Команда: **Досмахан Ұлдана** (руководитель проекта, документация) · **Жігерлі Нұрсұлу** (разработка). Группа АЖ-47.
Заказчик: Тамара Кокеновна (ITech Research — условное название организации).

Условные обозначения: **[Д]** — допущение, подлежит замене измерением; **[?]** — данные не получены, заполняет команда.
Где результат получен реальным запуском (тесты, симуляция, бэкап), это указано явно.

| ЛЗ | Тема | Артефакты |
|---|---|---|
| 1 | Рынок труда, провальный проект, карточка | [project/market-analysis.md](project/market-analysis.md), [project/card.md](project/card.md) |
| 2 | Модель поставки, рабочее пространство | [adr/0001-model-postavki.md](adr/0001-model-postavki.md), [wiki/](wiki/), [.github/ISSUE_TEMPLATE](../.github/ISSUE_TEMPLATE) |
| 3 | Бизнес-кейс, устав, финмодель | [business/business-case.md](business/business-case.md), [business/charter.md](business/charter.md), [business/finmodel.xlsx](business/finmodel.xlsx), [adr/0002-variant-resheniya.md](adr/0002-variant-resheniya.md) |
| 4 | Стейкхолдеры, story map, бэклог, НФТ | [requirements/](requirements/) |
| 5 | WBS, релизы, зависимости, RACI, capacity | [plan/](plan/) |
| 6 | Прогноз Монте-Карло | [plan/forecast.md](plan/forecast.md), [../notebooks/monte_carlo.py](../notebooks/monte_carlo.py), [../data/throughput.csv](../data/throughput.csv) |
| 7 | RAID, модель угроз, соответствие | [security/](security/) |
| 8 | SoW, SLA/SLO, бюджет | [plan/sow.md](plan/sow.md), [ops/sla-slo.md](ops/sla-slo.md), [plan/ops-budget.md](plan/ops-budget.md) |
| 9 | Два спринта, метрики потока | [process/board-and-sprints.md](process/board-and-sprints.md), [../scripts/flow_metrics.py](../scripts/flow_metrics.py) |
| 10 | CI/CD и DORA | [../.github/workflows/ci.yml](../.github/workflows/ci.yml), [ops/release-plan.md](ops/release-plan.md), [../scripts/dora.py](../scripts/dora.py) |
| 11 | Тест-план, UAT, инцидент, runbook | [qa/](qa/), [ops/runbook.md](ops/runbook.md) |
| 12 | ИИ-функция: evals, стоимость | [../evals/](../evals/), [adr/0003-ai-funktsiya.md](adr/0003-ai-funktsiya.md) |
| 13 | ИИ-ассистент менеджера | [process/ai-status-assistant.md](process/ai-status-assistant.md), [../scripts/status_report.py](../scripts/status_report.py) |
| 14 | Портфель, статус-отчёт, изменения | [portfolio/wsjf.md](portfolio/wsjf.md), [portfolio/status-report.md](portfolio/status-report.md), [portfolio/change-management.md](portfolio/change-management.md) |
| 15 | Защита, портфолио | [portfolio/README.md](portfolio/README.md) |

Итоговый отчёт по всем работам (kk): `docs/portfolio/SkillHub_for_Teams_esep.docx`.
Запуск, деплой и подготовка к защите: [GUIDE.md](GUIDE.md).

**Раскрытие использования ИИ.** Код доработок и черновики документов подготовлены с помощью ассистента Claude (Anthropic).
Команда проверяет каждое утверждение и каждую цифру перед сдачей; ответственность за содержание — на команде.
