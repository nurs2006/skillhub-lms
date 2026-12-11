# ЛЗ 15. Итоговое портфолио: сверка с обязательным списком курса

Сдаётся одним репозиторием: **github.com/nurs2006/skillhub-lms** (+ отчёт к защите по шаблону курса [SkillHub_qorgau_esebi.docx](SkillHub_qorgau_esebi.docx), сводный отчёт по ЛЗ 1–15 [SkillHub_for_Teams_esep.docx](SkillHub_for_Teams_esep.docx) и презентация [SkillHub_qorgau.pptx](SkillHub_qorgau.pptx)).
Статус на 03.12.2026: ✅ готово · 🟡 готово частично (что осталось — в комментарии) · ⏳ по плану позже.

| № | Обязательный артефакт (план курса) | Где в репозитории | Статус |
|---|---|---|---|
| 1 | Устав проекта и бизнес-кейс с моделью TCO/ROI | [charter.md](../business/charter.md), [business-case.md](../business/business-case.md), [finmodel.xlsx](../business/finmodel.xlsx) | ✅ |
| 2 | Журнал ADR (не менее 3 решений) | [docs/adr/](../adr/) — 4 решения: модель поставки, вариант решения, ИИ-функция, хранение данных | ✅ |
| 3 | Матрица стейкхолдеров и план коммуникаций | [stakeholders.md](../requirements/stakeholders.md) | ✅ |
| 4 | Story map, бэклог в трекере, спецификация НФТ | [story-map.png](../requirements/story-map.png), [backlog.md](../requirements/backlog.md) + GitHub Issues, [nfr.md](../requirements/nfr.md) | ✅ |
| 5 | WBS, план релизов, карта зависимостей, RACI | [wbs.md](../plan/wbs.md) (RACI внутри), [release-plan.md](../ops/release-plan.md), [dependencies.md](../plan/dependencies.md) | ✅ |
| 6 | Вероятностная оценка сроков (Монте-Карло, notebook) | [forecast.md](../plan/forecast.md), [monte_carlo.ipynb](../../notebooks/monte_carlo.ipynb) | ✅ |
| 7 | RAID-журнал, модель угроз, чек-лист соответствия | [raid.md](../security/raid.md), [threat-model.md](../security/threat-model.md) (+ JSON для OWASP Threat Dragon), [compliance.md](../security/compliance.md) | ✅ |
| 8 | SoW, SLA/SLO, бюджет и юнит-экономика | [sow.md](../plan/sow.md), [sla-slo.md](../ops/sla-slo.md), [ops-budget.md](../plan/ops-budget.md) | ✅ |
| 9 | Отчёт о метриках потока за 2 спринта, протоколы ретроспектив | [board-and-sprints.md](../process/board-and-sprints.md) (метрики и ретро Спринта 1 — выгрузка 04.12, [CFD](../process/sprint-1-cfd.png)), скрипты `scripts/sprint_metrics.py`, `scripts/flow_metrics.py`; поток PR — [дашборд](../../notebooks/project_dashboard.ipynb); итоговая ретроспектива — [lessons-learned.md](lessons-learned.md) | 🟡 Спринт 1 — ✅; Спринт 2 (16.12–29.12) ещё не начался |
| 10 | CI/CD-конвейер и дашборд DORA | [ci.yml](../../.github/workflows/ci.yml), [release.yml](../../.github/workflows/release.yml), [dora-dashboard.png](../ops/dora-dashboard.png), [dora-metrics.json](../ops/dora-metrics.json) | ✅ |
| 11 | План тестирования, протокол UAT, postmortem, runbook | [test-plan.md](../qa/test-plan.md), [uat.md](../qa/uat.md) (протокол 2 — независимый UAT 03.12.2026: 16/16), [postmortem](../qa/postmortem-login-redirect.md), runbook [ru](../ops/runbook.md) / [kk](../ops/runbook.kk.md) | ✅ (приёмка заказчиком — после сервера пилота) |
| 12 | Карточка ИИ-функции, eval-набор, расчёт стоимости инференса | [evals/README.md](../../evals/README.md), наборы `evals/*.jsonl`, [llm-results-2026-12-03.json](../../evals/llm-results-2026-12-03.json), [ADR-0003](../adr/0003-ai-funktsiya.md) | ✅ |
| 13 | Автоматизация PM-процесса + журнал проверки | [ai-status-assistant.md](../process/ai-status-assistant.md), [status-report.yml](../../.github/workflows/status-report.yml), [шаблон промпта](../process/prompts/status-report.md) | ✅ |
| 14 | Таблица WSJF, дашборд руководителя, статус-отчёт | [wsjf.md](wsjf.md), [project_dashboard.ipynb](../../notebooks/project_dashboard.ipynb), [status-report.md](status-report.md), [change-management.md](change-management.md) | ✅ |
| 15 | Документ извлечённых уроков | [lessons-learned.md](lessons-learned.md) | ✅ (уроки и три действия ретроспективы) |
| 16 | Презентация защиты | [SkillHub_qorgau.pptx](SkillHub_qorgau.pptx) (13 слайдов, 15 мин, заметки докладчика в каждом слайде) | ✅ |

Дополнительно к ЛЗ 15: роли на защите (кто какие слайды) — [defense-roles.md](defense-roles.md); подготовка к собеседованию — Ұлдана: [interview-prep.md](interview-prep.md), [резюме](resume-draft.md); Нұрсұлу: [interview-prep-nursulu.md](interview-prep-nursulu.md) (там же резюме).

## Раскрытие использования ИИ
Код, тесты и черновики документов подготовлены с помощью ИИ-ассистента (Claude Code); каждое число и ссылка сверены с источником, команда несёт ответственность за содержание. В продукте — локальная модель qwen2.5:7b (Ollama) только для маршрутизации вопросов; статус-отчёт пишет локальная модель, проверяет руководитель проекта.
