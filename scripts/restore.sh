#!/usr/bin/env bash
set -e
source ../.env 2>/dev/null || true
FILE="$1"
if [ -z "$FILE" ]; then echo "Usage: ./restore.sh backups/db_xxx.sql"; exit 1; fi
cat "$FILE" | docker compose exec -T postgres psql -U "${POSTGRES_USER:-startrend}" "${POSTGRES_DB:-startrend_license}"
echo "Restored $FILE"
