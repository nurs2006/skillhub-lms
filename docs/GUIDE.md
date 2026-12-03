# Инструкция команды: запуск, деплой, GitHub, защита

Всё ниже проверено 02.12.2026 на чистом клоне репозитория: `docker compose up`, создание администратора, 8 браузерных сценариев UAT и 19 интеграционных тестов против Docker-развёртывания, бэкап и восстановление.

---

## 1. Запустить у себя и открыть сайт

### Вариант А — Docker (проще всего, рекомендуется)
Нужно: [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/macOS) или Docker Engine (Linux) и Git.

```bash
git clone https://github.com/nurs2006/skillhub-lms
cd skillhub-lms
cp .env.example .env
```
Откройте `.env` и заполните (пароли — любые свои, не короче 8 символов):
```
POSTGRES_PASSWORD=придумайте-пароль-БД
ADMIN_EMAIL=admin@company.kz
ADMIN_PASSWORD=придумайте-пароль-админа
SEED_DEMO=1
SEED_DEMO_PASSWORD=пароль-для-демо-аккаунтов
INSECURE_COOKIES=1
```
`INSECURE_COOKIES=1` — только для запуска по `http://` (локально). На сервере с HTTPS поставьте `0`.

```bash
docker compose up -d --build                    # первая сборка ~3–5 минут
docker compose exec app node scripts/db-seed.mjs   # создаёт администратора и демо-данные
docker compose exec app node scripts/db-seed-faq.mjs   # 20 стартовых статей FAQ (US-19)
```
Откройте **http://localhost:3000**.

| Кто | Логин | Пароль | Куда попадёт |
|---|---|---|---|
| Администратор | значение `ADMIN_EMAIL` | `ADMIN_PASSWORD` | /admin — курсы, файлы, пользователи, журнал |
| Наставник | `mentor@demo.local` | `SEED_DEMO_PASSWORD` | /mentor — подопечные, вопросы, CSV |
| Сотрудник | `employee1@demo.local` … `employee5@demo.local` | `SEED_DEMO_PASSWORD` | /dashboard — курсы, прогресс |

Остановить: `docker compose down` (данные сохраняются в томе `pgdata`). Удалить вместе с данными: `docker compose down -v`.

### Вариант Б — без Docker (для разработки)
Нужно: Node.js 22 и PostgreSQL 16.
```bash
npm ci
createdb skillhub
export DATABASE_URL=postgres://ВАШ_ПОЛЬЗОВАТЕЛЬ:ПАРОЛЬ@localhost:5432/skillhub
export ADMIN_EMAIL=admin@company.kz ADMIN_PASSWORD='не-короче-8' SEED_DEMO=1 SEED_DEMO_PASSWORD='не-короче-8'
npm run db:migrate && npm run db:seed
npm run dev        # http://localhost:3000, изменения в коде видны сразу
```
На Windows вместо `export` используйте `set` (cmd) или `$env:ИМЯ="..."` (PowerShell), либо просто положите переменные в `.env` — скрипты `db:migrate` и `db:seed` читают его сами.

### Включить ИИ-модель (необязательно)
Без модели вопросы распределяются правилами. Чтобы включить модель:
```bash
ollama pull qwen2.5:7b          # установка: https://ollama.com/download
```
В `.env` добавьте `OLLAMA_URL=http://host.docker.internal:11434` (Docker Desktop) или `http://localhost:11434` (вариант Б), затем `docker compose up -d`.

---

## 2. Деплой на сервер (пилот)

**Почему не Vercel/Netlify:** приложение хранит загруженные файлы и курсы на диске и использует PostgreSQL — нужен сервер с постоянным диском. Подходит любой VPS с Ubuntu 22.04/24.04, 2 vCPU, 4 ГБ ОЗУ (8 ГБ — если на нём же будет ИИ-модель), 40 ГБ диска. Для ПДн сотрудников — провайдер в Казахстане или сервер заказчика.

### Шаг 1. Домен
В DNS домена создайте A-запись, например `skillhub.company.kz → IP сервера`. Без домена HTTPS не получить (можно временно открыть по IP через http, см. шаг 4б).

### Шаг 2. Подготовить сервер (один раз)
```bash
ssh root@IP_СЕРВЕРА
curl -fsSL https://get.docker.com | sh
apt-get install -y git
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
```

### Шаг 3. Код и настройки
```bash
git clone https://github.com/nurs2006/skillhub-lms /opt/skillhub-lms
cd /opt/skillhub-lms
cp .env.example .env
nano .env
```
В `.env` на сервере:
```
POSTGRES_PASSWORD=длинный-случайный-пароль
ADMIN_EMAIL=admin@company.kz
ADMIN_PASSWORD=длинный-пароль-администратора
SEED_DEMO=0                      # на пилоте с реальными людьми демо-аккаунты не нужны
INSECURE_COOKIES=0
DOMAIN=skillhub.company.kz
```

### Шаг 4а. Запуск с HTTPS (основной вариант)
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose exec app node scripts/db-seed.mjs
./scripts/healthcheck.sh https://skillhub.company.kz
```
Caddy сам получит сертификат Let's Encrypt. Порт 3000 наружу не открыт — только 80/443.

### Шаг 4б. Временно без домена (только для показа)
```bash
# в .env: INSECURE_COOKIES=1
docker compose up -d --build
docker compose exec app node scripts/db-seed.mjs
ufw allow 3000
```
Сайт: `http://IP_СЕРВЕРА:3000`. Для реальных сотрудников так не оставлять.

### Шаг 5. Резервные копии и мониторинг
```bash
crontab -e
# добавить строку:
15 2 * * * cd /opt/skillhub-lms && ./scripts/docker-backup.sh >> backups/backup.log 2>&1
```
Проверка восстановления (учения, задача #18): `./scripts/docker-restore.sh backups/db-<дата>.dump`.
Мониторинг: в GitHub → Settings → Secrets and variables → Actions → **Variables** создайте `PILOT_URL=https://skillhub.company.kz` — workflow `Uptime` будет проверять сайт каждые 15 минут в рабочее время.

### Шаг 6. Обновление (релиз) и откат
```bash
cd /opt/skillhub-lms
./scripts/docker-backup.sh                 # копия перед релизом
git fetch --tags && git checkout v1.0      # нужная версия
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```
Откат: `git checkout <предыдущий тег>` и та же команда `up -d --build`; если менялась схема БД — `./scripts/docker-restore.sh` с копией, сделанной перед релизом. Подробно: [ops/runbook.md](ops/runbook.md) · [ops/runbook.kk.md](ops/runbook.kk.md).

### Нагрузочный тест на сервере (НФТ-01)
С любого компьютера с [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/), временно включив `SEED_DEMO=1`:
```bash
k6 run -e APP_URL=https://skillhub.company.kz -e PASSWORD=<SEED_DEMO_PASSWORD> tests/load/k6-pilot.js
```

---

## 3. Что где в GitHub

Репозиторий: **https://github.com/nurs2006/skillhub-lms**

| Вкладка / папка | Что там | Какая ЛЗ |
|---|---|---|
| **Code → README.md** | Описание проекта, запуск | все |
| `src/` | Код приложения (Next.js). `src/lib/server/` — вход, роли, прогресс, ИИ; `src/app/api/` — API; `src/components/mentor/` — панель наставника | — |
| `db/schema.sql` | Таблицы PostgreSQL | 4, 5 |
| `tests/` | `unit` (17), `e2e` (19), `browser` — UAT (8), `load` — k6 | 10, 11 |
| `docs/README.md` | **Оглавление документации: какая ЛЗ → какой файл** | все |
| `docs/project/` | Вакансии (тексты), частоты, TSB, карточка | 1 |
| `docs/adr/` | Архитектурные решения 0001–0004 | 2, 3, 12 |
| `docs/business/` | Бизнес-кейс, устав, финмодель `.xlsx/.ods` с формулами | 3 |
| `docs/requirements/` | Стейкхолдеры, интервью, бэклог, story map, НФТ | 4 |
| `docs/plan/` | WBS, RACI, capacity, зависимости, прогноз Монте-Карло, SoW, бюджет | 5, 6, 8 |
| `docs/security/` | RAID (20 рисков), модель угроз, ПДн, результаты сканеров | 7 |
| `docs/process/` | Доска и спринты, ИИ-ассистент статуса | 9, 13 |
| `docs/ops/` | Релизный план, SLA/SLO, runbook (ru, kk) | 8, 10, 11 |
| `docs/qa/` | Тест-план, UAT, разбор инцидента, скриншоты | 11 |
| `evals/` | Набор вопросов для ИИ, оценка, прогон модели | 12 |
| `notebooks/monte_carlo.py`, `data/throughput.csv` | Прогноз сроков | 6 |
| `docs/portfolio/` | WSJF, статус-отчёт, изменения, портфолио, **итоговый отчёт .docx** | 14, 15 |
| `docs/wiki/` | Тексты страниц вики (перенести во вкладку Wiki) | 2 |
| **Issues** | Бэклог: US-01…US-17 + задачи и риски #18–25; закрытые = сделано | 2, 4, 9 |
| **Milestones** (Issues → Milestones) | Вехи M3, M4, M5 с датами | 5 |
| **Actions** | CI: сборка, тесты, браузерный UAT, gitleaks, Trivy — все зелёные | 10 |
| `.github/` | Пайплайны CI и Uptime, шаблоны задач и PR | 2, 10 |

**Сделайте до показа преподавателю (5 минут в интерфейсе GitHub):**
1. Settings → Collaborators → добавить преподавателя (доступ на чтение) — **без этого работа считается несданной**.
2. Settings → General → Features → включить **Wikis**, перенести страницы из `docs/wiki/`.
3. Projects → New project → Board → добавить все issues; колонки Backlog, Ready, In progress, Review, Blocked, Done.
4. Settings → Rules → Rulesets → защитить `main` (PR + 1 одобрение + обязательные проверки CI) — задача #19.

---

## 4. Что сказать преподавателю

### Короткая версия (1 минута)
> «Наш проект — SkillHub for Teams, корпоративная платформа обучения на казахском и русском для ввода новых сотрудников. Заказчик — Тамара Кокеновна. Проблема: наставник тратит около 20 часов на каждого новичка, а статус обучения никто не видит. Мы за семестр превратили учебную LMS в пилот: вход с ролями, прогресс на сервере, панель наставника, ИИ-подсказки по вопросам сотрудников. Все 15 лабораторных лежат в одном репозитории, оглавление — в docs/README.md, итоговый отчёт — в docs/portfolio. Код проверяется в CI: 44 автотеста, включая 8 браузерных сценариев приёмки, и сканеры безопасности».

### Как показывать (по порядку, ~10 минут)
1. **README → docs/README.md** — таблица «ЛЗ → файл»: показывает, что всё в одном месте.
2. **Бизнес-кейс** — главное: мы честно показали, что Moodle дешевле (1 300 против 1 802 тыс ₸ за 3 года; цены — из открытых источников с датами), и выбрали доработку *условно*, с тремя проверяемыми гипотезами. Это сильный момент — преподаватели ценят честность больше подгонки.
3. **Прогноз Монте-Карло** — «срок называем с вероятностью: P50 и P85, а не одной датой».
4. **Демо на сайте** (сквозной сценарий): наставник создаёт сотрудника и назначает курс → сотрудник входит, проходит урок, задаёт вопрос «Как построить диаграмму?» → ИИ даёт ссылку на урок → наставник в панели видит процент и вопрос. Покажите и негатив: сотрудник открывает /admin — его не пускает.
5. **Actions** — зелёный CI; **Issues** — бэклог с закрытыми историями и вехами.
6. **Разбор инцидента** (docs/qa/postmortem-login-redirect.md) — «мы нашли реальную ошибку, разобрали без поиска виноватых и добавили тест, который её ловит».
7. **ИИ (evals/README.md)** — «правила показали 100 % на своих данных и 30 % на новых — поэтому мы всегда меряем на отложенном наборе; у функции безопасный запасной режим, ошибок опасного типа — 0».

### Если спросят — как отвечать
| Вопрос | Ответ |
|---|---|
| Где интервью / UAT с заказчиком? | «Бриф и формы готовы (docs/requirements/interviews.md, docs/qa/uat.md), встреча назначена на … [дата]. Пока помечаем такие данные как [Д] — допущения, не выдаём их за факт». |
| Почему цифры в бизнес-кейсе помечены [Д]? | «Это допущения до интервью. План замены — в конце бизнес-кейса. Точка безубыточности — 63 % ожидаемого эффекта, поэтому главный вопрос интервью — число новичков». |
| Почему метрики спринтов не посчитаны? | «Доску в GitHub начали вести поздно — это наш урок, записан в портфолио. Бэклог перенесён в Issues, метрики считаются скриптом scripts/flow_metrics.py с этой недели». |
| Использовали ли ИИ? | «Да, ассистент Claude — для кода и черновиков документов. Это раскрыто в README и отчёте. Каждую цифру мы проверяли: например, ассистент сам нашёл, что регулярное выражение считало слово "компании" как "ИИ", и пересчитал вакансии». |
| Почему ИИ-модель не запущена на пилоте? | «Включаем только после измерения качества на отложенном наборе (порог macro-F1 0,80). Без модели функция работает на правилах и никогда не отправляет организационный вопрос не туда». |
| Кто что делал? | Ұлдана — руководитель проекта: бизнес-кейс, устав, риски, коммуникация с заказчиком, статус-отчёты. Нұрсұлу — разработка: серверная часть, БД, панель, тесты, CI, деплой. (Скорректируйте под то, как было на самом деле, и впишите в docs/wiki/submissions.md). |
| Что бы сделали иначе? | «Завели бы доску в GitHub с первой недели и браузерный тест входа — с первого дня». |

**Важно:** говорите только то, что можете показать. Где стоит [?] — это честно «ещё не сделано», так и говорите, и называйте дату. Это засчитывается лучше, чем красивая, но непроверяемая цифра.
