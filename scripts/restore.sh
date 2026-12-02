#!/usr/bin/env bash
# Восстановление из копии (runbook docs/ops/runbook.md, раздел «Восстановление»).
# Использование: ./scripts/restore.sh backups/db-YYYYmmdd-HHMMSS.dump [backups/files-....tar.gz]
set -euo pipefail
: "${DATABASE_URL:?DATABASE_URL is required}"
DUMP="${1:?path to .dump}"
FILES="${2:-}"
START=$(date +%s)
pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" "$DUMP"
if [ -n "$FILES" ]; then tar -xzf "$FILES"; fi
psql "$DATABASE_URL" -tAc "SELECT 'users='||count(*) FROM users UNION ALL SELECT 'progress='||count(*) FROM lesson_progress"
echo "restore ok in $(( $(date +%s) - START ))s"
