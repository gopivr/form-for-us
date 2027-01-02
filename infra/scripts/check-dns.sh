#!/usr/bin/env bash
# Stops early, with instructions, while the domain of the site is not ready.
# Without this the certificate step would hang.
set -euo pipefail
site="${TF_VAR_domain_name:?}"
zones=$(aws ssm get-parameter --name /platform/dns --query Parameter.Value --output text | jq .zones)

# The domain itself or the closest one above it.
domain=$(jq -r --arg s "$site" '[keys[] | select(. as $d | $s == $d or ($s | endswith("." + $d)))] | max_by(length) // empty' <<<"$zones")
if [ -z "$domain" ]; then
  echo "::error::The platform has no domain for ${site}. It has: $(jq -r 'keys | join(", ")' <<<"$zones"). Change DOMAIN_NAME here, or add the domain to DOMAIN_NAMES in gopivr/aws-platform and run the Platform workflow."
  exit 1
fi

expected=$(jq -r --arg d "$domain" '.[$d].name_servers[]' <<<"$zones" | sort)
actual=$(dig +short NS "$domain" @1.1.1.1 | sed 's/\.$//' | sort) || actual=""
if [ "$expected" != "$actual" ]; then
  echo "::error::${domain} does not point to AWS yet. Set these name servers where the domain is managed, wait until the change is visible, usually within an hour, and run this workflow again: $(paste -sd' ' <<<"$expected")"
  exit 1
fi
echo "${domain} points to its Route 53 zone."
