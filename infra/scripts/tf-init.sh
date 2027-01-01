#!/usr/bin/env bash
# Usage: tf-init.sh dns|foundation|backend
set -euo pipefail
stack="$1"
account=$(aws sts get-caller-identity --query Account --output text)
bucket="fresveg-tfstate-${account}"

terraform -chdir="$(dirname "$0")/../terraform/${stack}" init -input=false -backend-config="bucket=${bucket}"
