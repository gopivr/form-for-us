#!/usr/bin/env bash
# Stops early, with instructions, when the shared platform is missing or off.
set -euo pipefail
if ! config=$(aws ssm get-parameter --name /platform/config --query Parameter.Value --output text 2>&1); then
  [[ "$config" == *ParameterNotFound* ]] || { echo "$config" >&2; exit 1; }
  echo "::error::The platform does not exist yet. Run the Platform workflow in gopivr/aws-platform first."
  exit 1
fi
if [ "$(jq -r .running <<<"$config")" != true ]; then
  echo "::error::The platform is turned off. Run the Platform workflow in gopivr/aws-platform first."
  exit 1
fi
if ! out=$(aws ssm get-parameter --name /farmforus/database-admin-password --query Parameter.Name --output text 2>&1); then
  [[ "$out" == *ParameterNotFound* ]] || { echo "$out" >&2; exit 1; }
  echo "::error::The platform has no database for farmforus. Add it to the databases in gopivr/aws-platform and run the Platform workflow."
  exit 1
fi
echo "The platform is ready."
