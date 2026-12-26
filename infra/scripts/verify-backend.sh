#!/usr/bin/env bash
# Confirms that the new version is live and not rolled back, through the public URL.
set -euo pipefail
expected=$(terraform -chdir="$(dirname "$0")/../terraform/backend" output -raw task_definition_arn)
running=$(aws ecs describe-services --cluster fresveg --services fresveg \
  --query 'services[0].taskDefinition' --output text)
if [ "$expected" != "$running" ]; then
  echo "::error::The new version failed to start and ECS went back to ${running}. See the /fresveg/backend log group."
  exit 1
fi

for path in /api/health /api/v1/catalog/products; do
  curl --fail --silent --show-error --output /dev/null \
    --retry 10 --retry-delay 15 --retry-all-errors --max-time 30 "https://${DOMAIN_NAME}${path}"
  echo "OK ${path}"
done
