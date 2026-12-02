# SkillHub for Teams

Корпоративная платформа обучения на казахском и русском: сотрудник проходит курс, наставник видит, кто что прошёл и кто застрял.
Учебный проект дисциплины «Планирование IT-проектов», группа АЖ-47 — **Досмахан Ұлдана** (руководитель проекта), **Жігерлі Нұрсұлу** (разработка). Код проекта: SH-T-2026.

- 🚀 **Как запустить, задеплоить и что показать преподавателю: [docs/GUIDE.md](docs/GUIDE.md)**
- 📁 Документация по всем 15 лабораторным: [docs/README.md](docs/README.md)
- 📄 Итоговый отчёт (kk): [docs/portfolio/SkillHub_for_Teams_esep.docx](docs/portfolio/SkillHub_for_Teams_esep.docx)
- 🗂 Доска: [GitHub Projects — SkillHub for Teams](https://github.com/users/nurs2006/projects/2) · бэклог: [Issues](https://github.com/nurs2006/skillhub-lms/issues) (US-01…US-17, вехи M3–M5) · Вики: исходники страниц в [docs/wiki](docs/wiki)

## Что умеет
| Роль | Возможности |
|---|---|
| Сотрудник | Вход по логину и паролю; курсы с видео, PDF, презентациями; прогресс хранится на сервере и переживает смену устройства; «продолжить с места»; язык kk/ru сохраняется в профиле; **«Задать вопрос»** — ИИ подсказывает нужный урок или передаёт вопрос наставнику |
| Наставник | Панель `/mentor`: подопечные, процент, незавершённые уроки, подсветка «нет активности 7 дней», назначение курса сотруднику или группе, создание аккаунтов, экспорт CSV, вопросы сотрудников и ответы |
| Администратор | Курсы и уроки, библиотека файлов (только PDF/MP4/PPTX с проверкой сигнатуры), пользователи и роли, журнал действий |

Безопасность: сессии в httpOnly-cookie (в БД — только SHA-256 токена), пароли bcrypt, роль проверяется на сервере (middleware + route handlers), блокировка подбора пароля, защита от открытого редиректа и CSV-инъекций.

## Стек
Next.js 15, TypeScript, Tailwind CSS, Framer Motion, next-intl · PostgreSQL 16 (`pg`) · Vitest · k6 · Docker Compose · GitHub Actions (CI, gitleaks, Trivy).

## Быстрый старт (Docker)
```bash
cp .env.example .env        # заполните POSTGRES_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d --build
docker compose exec app node scripts/db-seed.mjs
```
Откройте http://localhost:3000/login. Для демо-данных (наставник и 5 сотрудников `*@demo.local`) задайте `SEED_DEMO=1` и `SEED_DEMO_PASSWORD` в `.env` и повторите сид.
Локально по http (без HTTPS) добавьте `INSECURE_COOKIES=1`, иначе браузер не сохранит cookie сессии в production-сборке.

## Разработка без Docker
```bash
npm ci
export DATABASE_URL=postgres://user:pass@localhost:5432/skillhub ADMIN_EMAIL=admin@company.kz ADMIN_PASSWORD='не-короче-8'
npm run db:migrate && npm run db:seed
npm run dev
```

## Проверки
```bash
npm run lint && npm run typecheck && npm run check:i18n
npm test                                   # модульные (17)
APP_URL=http://localhost:3000 SEED_DEMO_PASSWORD=... npm run test:e2e   # интеграционные (19), нужен запущенный сервер и демо-данные
APP_URL=http://localhost:3000 SEED_DEMO_PASSWORD=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run test:uat   # браузерный UAT (8)
k6 run -e APP_URL=http://localhost:3000 -e PASSWORD=... tests/load/k6-pilot.js
```

## Эксплуатация
ИИ: задайте `OLLAMA_URL` и `OLLAMA_MODEL` (локальная модель); без них работает запасной классификатор на правилах.
Резервная копия — `scripts/backup.sh`, восстановление — `scripts/restore.sh`, проверка доступности — `scripts/healthcheck.sh`. Подробно: [docs/ops/runbook.md](docs/ops/runbook.md) · қазақша: [docs/ops/runbook.kk.md](docs/ops/runbook.kk.md).

## Структура
```
db/                 схема PostgreSQL
src/                приложение (src/lib/server — сессии, роли, прогресс, журнал)
tests/              unit, e2e, load
scripts/            миграции, сид, бэкап, метрики потока, DORA, статус-отчёт
notebooks/          прогноз Монте-Карло (ЛЗ 6)
evals/              набор и базовое решение для ИИ-функции (ЛЗ 12)
docs/               adr, business, requirements, plan, security, qa, ops, process, portfolio, wiki
.github/            CI, uptime, шаблоны задач и PR
```

## Раскрытие использования ИИ
Доработки кода и черновики документации подготовлены с помощью ассистента Claude (Anthropic). Команда проверяет код (ревью, тесты) и каждую цифру в документах; ответственность за содержание несёт команда.
