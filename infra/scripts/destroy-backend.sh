#!/usr/bin/env bash
# Removes the Fargate service and everything else in the backend stack, if it exists.
set -euo pipefail
cd "$(dirname "$0")/../.."
infra/scripts/tf-init.sh backend
TF_VAR_state_bucket="farmforus-tfstate-$(aws sts get-caller-identity --query Account --output text)"
export TF_VAR_state_bucket TF_VAR_image_tag=unused

if [ -n "$(terraform -chdir=infra/terraform/backend state list)" ]; then
  terraform -chdir=infra/terraform/backend destroy -auto-approve -lock-timeout=10m
fi
