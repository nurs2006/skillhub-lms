# Runbook SkillHub for Teams

## Развёртывание с нуля
```bash
git clone https://github.com/nurs2006/skillhub-lms && cd skillhub-lms
cp .env.example .env    # заполнить POSTGRES_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d --build
docker compose exec app node scripts/db-seed.mjs   # создать администратора
./scripts/healthcheck.sh http://localhost:3000
```
Резервное копирование в Docker-развёртывании — cron на хосте: `15 2 * * * cd /opt/skillhub-lms && ./scripts/docker-backup.sh >> backups/backup.log 2>&1` (восстановление — `./scripts/docker-restore.sh`). Без Docker — `scripts/backup.sh` / `restore.sh`. Production с HTTPS: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build` (см. [GUIDE.md](../GUIDE.md)).

## Сценарий: «Сайт открывается, но вход не работает / прогресс не сохраняется»
**Признак:** пользователи сообщают «после входа снова страница входа» или «урок не отмечается»; `/api/health` → 503 или `db: down`.

**Диагностика:**
```bash
./scripts/healthcheck.sh https://<стенд>                  # 200 — приложение и БД живы
docker compose ps                                           # оба контейнера Up (healthy)?
docker compose logs --tail=100 app | grep -i error
docker compose exec db pg_isready -U skillhub
docker compose exec db psql -U skillhub -c "select count(*) from sessions where expires_at > now();"
```
**Действия:**
1. `db` не healthy → `docker compose restart db`; если не поднимается — проверить диск (`df -h`), освободить место.
2. Приложение без ошибок, но после входа снова вход → проверить, что сайт открыт по **HTTPS** (cookie с флагом Secure не ставится по http). Временный обход только для внутренней сети: `INSECURE_COOKIES=1`.
3. Данные повреждены → восстановление из копии (ниже).

**Эскалация:** через 30 минут без восстановления — Нұрсұлу (разработчик), затем ИТ-администратор заказчика. Сообщение заказчику — сразу.

## Восстановление из резервной копии (≤ 30 минут, НФТ-07)
```bash
ls -1t backups/db-*.dump | head -3
sha256sum -c backups/SHA256SUMS-<stamp>
docker compose exec -T app sh -c 'DATABASE_URL=$DATABASE_URL ./scripts/restore.sh backups/db-<stamp>.dump backups/files-<stamp>.tar.gz'
./scripts/healthcheck.sh
```
Протокол учений: 02.12.2026, локальный PostgreSQL 16, тестовые данные (7 пользователей): копия и восстановление на пустую БД, счётчики совпали, < 1 с.
Повторить на сервере пилота с реальным объёмом — **[?]** (задача в RAID).

## Сброс пароля пользователя
Администратор создаёт новую учётную запись в «Пользователи» либо (в консоли):
```bash
docker compose exec app node -e "require('bcryptjs').hash(process.argv[1],10).then(console.log)" 'НовыйПароль123'
docker compose exec db psql -U skillhub -c "update users set password_hash='<хэш>' where email='user@company.kz';"
```
