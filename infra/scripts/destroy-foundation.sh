#!/usr/bin/env bash
# Deletes everything in the foundation stack, including the database. The dns
# stack is separate and is not touched. Safe to run again if it stops halfway.
# KEEP_COPY=true makes a last snapshot of the database first.
set -euo pipefail
cd "$(dirname "$0")/../.."
infra/scripts/tf-init.sh foundation
tf() { terraform -chdir=infra/terraform/foundation "$@"; }
resources=$(tf state list)

if [ -z "$resources" ]; then
  echo "There is nothing to delete."
  exit 0
fi

export TF_VAR_delete_database=true TF_VAR_db_final_snapshot=""
if grep -qx aws_db_instance.main <<<"$resources" && [ "$(infra/scripts/db.sh status)" != missing ]; then
  if [ "${KEEP_COPY:?}" = true ]; then
    TF_VAR_db_final_snapshot="fresveg-final-$(date -u +%Y%m%d-%H%M%S)"
    echo "The last copy of the database will be the snapshot ${TF_VAR_db_final_snapshot}."
  fi
  # A stopped database cannot be changed or copied. The schedule that keeps it
  # stopped must go first.
  tf destroy -auto-approve -lock-timeout=10m -target=aws_scheduler_schedule.keep_db_stopped
  infra/scripts/db.sh start
  tf apply -auto-approve -lock-timeout=10m -target=aws_db_instance.main
fi
tf destroy -auto-approve -lock-timeout=10m
