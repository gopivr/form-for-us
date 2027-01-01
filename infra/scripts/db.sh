#!/usr/bin/env bash
# Usage: db.sh start|stop|status
# Starts or stops the database and waits until it is done.
set -euo pipefail
id="fresveg-db"

status() {
  local out
  if out=$(aws rds describe-db-instances --db-instance-identifier "$id" \
    --query 'DBInstances[0].DBInstanceStatus' --output text 2>&1); then
    echo "$out"
  elif [[ "$out" == *DBInstanceNotFound* ]]; then
    echo "missing"
  else
    echo "$out" >&2
    return 1
  fi
}

case "$1" in
  start) goal=available from=stopped action=start-db-instance ;;
  stop) goal=stopped from=available action=stop-db-instance ;;
  status) status; exit ;;
  *) echo "Usage: $0 start|stop|status" >&2; exit 2 ;;
esac

for _ in $(seq 1 120); do
  now=$(status)
  echo "Database is ${now}"
  case "$now" in
    "$goal") exit 0 ;;
    missing)
      [ "$1" = start ] && echo "It will be created." && exit 0
      echo "There is no database to stop." >&2
      exit 1
      ;;
    # Any other state is a transition (starting, stopping, backing-up): wait for it.
    "$from") aws rds "$action" --db-instance-identifier "$id" >/dev/null || echo "Could not ${1} yet, retrying." ;;
  esac
  sleep "${POLL_SECONDS:-20}"
done
echo "Timed out waiting for the database to be ${goal}." >&2
exit 1
