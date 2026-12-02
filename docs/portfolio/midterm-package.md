# Рубежный контроль 1: пакет артефактов недель 1–8

Защита: чем проект подтверждён к середине семестра. Все ссылки открываются из репозитория.

| Что требует план курса | Артефакт | Неделя |
|---|---|---|
| Устав | [business/charter.md](../business/charter.md) | 3 |
| Бизнес-кейс и TCO/ROI | [business/business-case.md](../business/business-case.md), [finmodel.ods](../business/finmodel.ods) | 3 |
| Бэклог | [requirements/backlog.md](../requirements/backlog.md), [story map](../requirements/story-map.png), [Issues](https://github.com/nurs2006/skillhub-lms/issues), [доска](https://github.com/users/nurs2006/projects/2) | 4 |
| Функциональные и нефункциональные требования | [requirements/nfr.md](../requirements/nfr.md), [интервью](../requirements/interviews.md) | 4 |
| План | [plan/wbs.md](../plan/wbs.md), [plan/dependencies.md](../plan/dependencies.md) | 5 |
| Оценка | [notebook Монте-Карло](../../notebooks/monte_carlo.ipynb), [покер](../plan/planning-poker.md), [слайд](../plan/forecast-slide.png) | 6 |
| Риски | [security/raid.md](../security/raid.md), [модель угроз](../security/threat-model.md), [соответствие](../security/compliance.md) | 7 |
| Бюджет, SoW, SLA | [plan/ops-budget.md](../plan/ops-budget.md), [plan/sow.md](../plan/sow.md), [ops/sla-slo.md](../ops/sla-slo.md) | 8 |

## Защита за 10 минут
| Мин | Что говорим | Опора |
|---|---|---|
| 0–1 | Проблема: новички бросают обучение через 2–3 недели и боятся спрашивать; наставники отвечают на одно и то же (интервью) | interviews.md |
| 1–3 | Решение и выбор варианта: 4 варианта, SkillHub 1 802 тыс ₸ против Moodle 1 300 — выбран условно, ROI +27 %, запас прочности 21 % | business-case.md |
| 3–4 | Что изменили интервью: анонимный вопрос, FAQ, «под крыло»; WBS пересобран без увеличения часов | wbs.md |
| 4–6 | Сроки: P50 11.01, P85 01.02; покер — 44 SP; почему деление на скорость обманывает (32 %) | notebook, planning-poker.md |
| 6–8 | Риски: топ-5 и модель угроз — 3 открытые угрозы, все про анонимность и нагрузку, меры в бэклоге | raid.md, threat-model.json |
| 8–9 | Деньги эксплуатации: 323 720 ₸/год, 674 ₸ на пользователя, безубыточность против SaaS — 38 пользователей; VPS в РК | ops-budget.md |
| 9–10 | Что нужно от заказчика: сервер (D-01), список частых вопросов (D-05), участники UAT (D-04) | dependencies.md |
