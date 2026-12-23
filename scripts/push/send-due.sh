#!/usr/bin/env bash
# Hourly scheduler hook: asks production to send the check-ins that are due in each device's local hour (8, 13, 19 by default).
# Usage: scripts/push/send-due.sh [query]   e.g. "slot=morning&wide=1" or "dry=1".
# The cron secret is read from CRON_SECRET, or from the file named by CRON_SECRET_FILE.
# If both are unset, the previous path /home/box/secrets/softflow-cron-secret.txt is used as a fallback.
# The secret is never printed.
set -euo pipefail
if [ -n "${CRON_SECRET:-}" ]; then
  :
elif [ -n "${CRON_SECRET_FILE:-}" ]; then
  CRON_SECRET=$(cat "$CRON_SECRET_FILE")
elif [ -f /home/box/secrets/softflow-cron-secret.txt ]; then
  CRON_SECRET=$(cat /home/box/secrets/softflow-cron-secret.txt)
else
  echo "Set CRON_SECRET or CRON_SECRET_FILE" >&2
  exit 1
fi
: "${CRON_SECRET:?Set CRON_SECRET or CRON_SECRET_FILE}"
curl -fsS --max-time 60 -H "Authorization: Bearer $CRON_SECRET" "https://softflow-olive.vercel.app/api/push/send-due?${1:-}"; echo
