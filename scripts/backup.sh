#!/usr/bin/env bash
set -e
source ../.env 2>/dev/null || true
STAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p backups
docker compose exec -T postgres pg_dump -U "${POSTGRES_USER:-startrend}" "${POSTGRES_DB:-startrend_license}" > "backups/db_${STAMP}.sql"
echo "Backup saved: backups/db_${STAMP}.sql"
