#!/usr/bin/env bash
# Deletes this app's databases on the shared server, then everything in the app
# stack. The dns stack is separate and is not touched. Safe to run again if it
# stops halfway. Run destroy-backend.sh first.
set -euo pipefail
cd "$(dirname "$0")/../.."
infra/scripts/tf-init.sh app
tf() { terraform -chdir=infra/terraform/app "$@"; }
resources=$(tf state list)

if [ -z "$resources" ]; then
  echo "There is nothing to delete."
  exit 0
fi

# Missing after an earlier run that deleted the data but stopped later.
task=$(tf output -json | jq -r '.db_reset_task.value // empty')
if [ -n "$task" ] && grep -qx aws_ecs_task_definition.db_reset <<<"$resources"; then
  infra/scripts/check-platform.sh # the database must be running
  infra/scripts/reset-databases.sh "$task" "$(tf output -raw task_security_group_id)"
fi
tf destroy -auto-approve -lock-timeout=10m
