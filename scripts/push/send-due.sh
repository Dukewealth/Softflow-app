#!/usr/bin/env bash
# Hourly scheduler hook: asks production to send the check-ins that are due in each device's local hour (8, 13, 19 by default).
# Usage: scripts/push/send-due.sh [query]   e.g. "slot=morning&wide=1" or "dry=1". Reads the secret from the box, never prints it.
set -euo pipefail
S=$(cat /home/box/secrets/softflow-cron-secret.txt)
curl -fsS --max-time 60 -H "Authorization: Bearer $S" "https://softflow-olive.vercel.app/api/push/send-due?${1:-}"; echo
