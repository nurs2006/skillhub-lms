#!/usr/bin/env bash
# НФТ-02: проверка доступности стенда (запускается по расписанию из .github/workflows/uptime.yml).
set -euo pipefail
URL="${1:-${APP_URL:-http://localhost:3000}}/api/health"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$URL" || true)
echo "$(date -u +%FT%TZ) $URL -> $code"
[ "$code" = "200" ]
