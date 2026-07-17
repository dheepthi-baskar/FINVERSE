#!/bin/bash
# FinVerse Bank - One-shot MySQL setup script
# Usage: ./setup_database.sh [mysql_root_password]
# If no password is passed, it defaults to "root" (matches backend/src/main/resources/application.properties)

set -e

DB_PASS="${1:-root}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> Creating schema (finverse_bank) ..."
mysql -u root -p"${DB_PASS}" < "${SCRIPT_DIR}/database/schema.sql"

echo "==> Loading seed data ..."
mysql -u root -p"${DB_PASS}" < "${SCRIPT_DIR}/database/data.sql"

echo "==> Done. Database 'finverse_bank' is ready."
echo "    Login with: admin / password   (Admin)"
echo "                john_doe / password (Customer)"
