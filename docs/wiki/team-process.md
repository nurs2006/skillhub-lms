# Процесс команды
- Ветки: `feat/SH-12-short-name`, `fix/SH-30-...`, `docs/...`. Одна ветка — одна задача, живёт не дольше трёх дней.
- Коммиты: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- Каждый PR проходит CI и ревью второго участника (код, написанный с ИИ, — обязательно).
- Синхронизация: вторник и пятница, 15 минут. Демонстрация заказчику — раз в две недели.
- WIP: не более 2 карточек в In progress на человека. Политики столбцов, DoR и DoD — [process/board-and-sprints.md](../process/board-and-sprints.md).
- Хвалим публично, замечания — наедине. Решения — в журнал решений в день принятия.

## Настройка доски GitHub Projects (ЛЗ 2)
Доска: Projects → New project → **Board** → «SkillHub for Teams» → привязать к репозиторию `nurs2006/skillhub-lms`.

| Что | Значение |
|---|---|
| Колонки (поле Status) | Backlog · Ready · In progress · Review · Blocked · Done |
| Поле Size (Single select) | S · M · L (L в работу не берём — разбиваем) |
| Поле Owner | Assignees (Ұлдана / Нұрсұлу) |
| Поле Iteration | 2 недели: Спринт 1, Спринт 2 … |
| Поле Risk ID (Text) | R-01 … R-20 из RAID |
| Поле Story points (Number) | оценка из покера планирования (ЛЗ 6) |
| Представления | Board (по Status) · Table (все поля) · Roadmap (по Iteration / вехам) |
| WIP-лимиты (Board → колонка → Set limit) | In progress — 4 (2 на человека) · Review — 2 |
| Автоматизация (Workflows) | Item added → Backlog · PR merged → Done · Issue closed → Done |

Типы задач — метки `story`, `bug`, `tech`, `risk`; приоритет — `MVP` / `Should` / `Could`; шаблоны — `.github/ISSUE_TEMPLATE/`.
Доска: https://github.com/users/nurs2006/projects/2 (создана 02.12.2026; задачи #1–#25 на доске, статусы: Done — сделано, Blocked — ждёт сервера пилота или заказчика).
