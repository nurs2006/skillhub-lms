#!/usr/bin/env bash
# Резервная копия для Docker-развёртывания (US-14): дамп из контейнера db + курсы и загрузки.
# cron на сервере: 15 2 * * * cd /opt/skillhub-lms && ./scripts/docker-backup.sh >> backups/backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="${BACKUP_DIR:-backups}"; KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"; STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DIR"
docker compose exec -T db pg_dump -U skillhub --format=custom --no-owner skillhub > "$DIR/db-$STAMP.dump"
tar -czf "$DIR/files-$STAMP.tar.gz" data public/uploads
sha256sum "$DIR/db-$STAMP.dump" "$DIR/files-$STAMP.tar.gz" > "$DIR/SHA256SUMS-$STAMP"
find "$DIR" -type f -mtime +"$KEEP_DAYS" -delete
echo "backup ok: $STAMP"
