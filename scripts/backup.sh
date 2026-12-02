#!/usr/bin/env bash
# US-14 / НФТ-07: ежедневная резервная копия — дамп PostgreSQL + курсы (data/) + загруженные файлы.
# cron: 15 2 * * *  cd /opt/skillhub && ./scripts/backup.sh >> backups/backup.log 2>&1
set -euo pipefail
: "${DATABASE_URL:?DATABASE_URL is required}"
DIR="${BACKUP_DIR:-backups}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DIR"
pg_dump --format=custom --no-owner --dbname="$DATABASE_URL" --file="$DIR/db-$STAMP.dump"
tar -czf "$DIR/files-$STAMP.tar.gz" data public/uploads
sha256sum "$DIR/db-$STAMP.dump" "$DIR/files-$STAMP.tar.gz" > "$DIR/SHA256SUMS-$STAMP"
find "$DIR" -type f -mtime +"$KEEP_DAYS" -delete
echo "backup ok: $STAMP"
