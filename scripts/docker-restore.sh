#!/usr/bin/env bash
# Восстановление в Docker-развёртывании: ./scripts/docker-restore.sh backups/db-<stamp>.dump [backups/files-<stamp>.tar.gz]
set -euo pipefail
cd "$(dirname "$0")/.."
DUMP="${1:?path to .dump}"; FILES="${2:-}"; START=$(date +%s)
docker compose exec -T db pg_restore -U skillhub --clean --if-exists --no-owner -d skillhub < "$DUMP"
if [ -n "$FILES" ]; then tar -xzf "$FILES"; fi
docker compose exec -T db psql -U skillhub -d skillhub -tAc "SELECT 'users='||count(*) FROM users UNION ALL SELECT 'progress='||count(*) FROM lesson_progress"
echo "restore ok in $(( $(date +%s) - START ))s"
