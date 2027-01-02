#!/usr/bin/env bash
# Usage: reset-databases.sh TASK_DEFINITION SECURITY_GROUP
# Runs the db-reset task once and waits for it. DELETES ALL DATA of this app.
set -euo pipefail
config=$(aws ssm get-parameter --name /platform/config --query Parameter.Value --output text)
get() { jq -r "$1" <<<"$config"; }

task=$(aws ecs run-task --cluster "$(get .cluster_name)" --launch-type FARGATE --task-definition "$1" \
  --network-configuration "awsvpcConfiguration={subnets=[$(get '.public_subnet_ids | join(",")')],securityGroups=[$2,$(get .db_clients_security_group_id)],assignPublicIp=ENABLED}" \
  --query 'tasks[0].taskArn' --output text)
if [ "$task" = None ]; then
  echo "::error::AWS did not start the db-reset task. Run the workflow again."
  exit 1
fi
aws ecs wait tasks-stopped --cluster "$(get .cluster_name)" --tasks "$task"

result=$(aws ecs describe-tasks --cluster "$(get .cluster_name)" --tasks "$task" \
  --query 'tasks[0].[containers[0].exitCode, stoppedReason]' --output text)
if [ "${result%%$'\t'*}" != 0 ]; then
  echo "::error::Deleting the databases failed (${result}). See the log group /farmforus/db-reset."
  exit 1
fi
echo "The databases are deleted."
