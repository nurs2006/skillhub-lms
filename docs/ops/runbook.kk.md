# SkillHub for Teams — пайдалану нұсқаулығы (runbook, қазақша)

Орысша нұсқасы: [runbook.md](runbook.md).

## Нөлден орналастыру
```bash
git clone https://github.com/nurs2006/skillhub-lms && cd skillhub-lms
cp .env.example .env    # POSTGRES_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD толтырыңыз
docker compose up -d --build
docker compose exec app node scripts/db-seed.mjs   # әкімшіні құру
./scripts/healthcheck.sh http://localhost:3000
```
Күнделікті резервтік көшірме (Docker) — хосттағы cron: `15 2 * * * cd /opt/skillhub-lms && ./scripts/docker-backup.sh >> backups/backup.log 2>&1`; қалпына келтіру — `./scripts/docker-restore.sh`. HTTPS-пен production: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`.

## Сценарий: «Сайт ашылады, бірақ кіру жұмыс істемейді / прогресс сақталмайды»
**Белгісі:** пайдаланушылар «кіргеннен кейін қайтадан кіру беті шығады» немесе «сабақ белгіленбейді» дейді; `/api/health` → 503 немесе `db: down`.

**Диагностика:**
```bash
./scripts/healthcheck.sh https://<стенд>          # 200 — қосымша мен БД жұмыс істейді
docker compose ps                                   # екі контейнер де Up (healthy)?
docker compose logs --tail=100 app | grep -i error
docker compose exec db pg_isready -U skillhub
```
**Әрекеттер:**
1. `db` healthy емес → `docker compose restart db`; көтерілмесе — дискіні тексеру (`df -h`).
2. Қате жоқ, бірақ кіргеннен кейін қайтадан кіру беті → сайт **HTTPS** арқылы ашылғанын тексеру (Secure белгісі бар cookie http арқылы орнатылмайды).
3. Деректер бүлінсе → көшірмеден қалпына келтіру (төменде).

**Эскалация:** 30 минут ішінде қалпына келмесе — Нұрсұлу (әзірлеуші), содан кейін тапсырыс берушінің IT-әкімшісі. Тапсырыс берушіге бірден хабарлау.

## Резервтік көшірмеден қалпына келтіру (≤ 30 минут, НФТ-07)
```bash
ls -1t backups/db-*.dump | head -3
sha256sum -c backups/SHA256SUMS-<stamp>
docker compose exec -T app sh -c './scripts/restore.sh backups/db-<stamp>.dump backups/files-<stamp>.tar.gz'
./scripts/healthcheck.sh
```

## Релизді кері қайтару (rollback, ≤ 15 минут)
1. Кері қайтару шешімі және тапсырыс берушіге хабарлама.
2. `git checkout <алдыңғы тег> && docker compose up -d --build`.
3. БД схемасы өзгерсе — `./scripts/restore.sh backups/db-<релиз алдындағы>.dump`.
4. `./scripts/healthcheck.sh` → 200; әр рөлмен кіріп тексеру.
5. Инциденттер журналына жазу, 2 жұмыс күні ішінде талдау.

## ЖИ-маршрутизаторды қосу
`.env` ішінде: `OLLAMA_URL=http://<сервер>:11434`, `OLLAMA_MODEL=qwen2.5:3b`. Модель қолжетімсіз болса, жүйе өздігінен ережелерге ауысады — сұрақтар жоғалмайды.
