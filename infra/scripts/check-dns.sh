#!/usr/bin/env bash
# Stops the pipeline early, with instructions, while the domain does not point
# to the Route 53 zone yet. Without this the certificate step would hang.
set -euo pipefail
cd "$(dirname "$0")/../terraform/foundation"
domain="${TF_VAR_domain_name:?}"
expected=$(terraform output -json name_servers | jq -r '.[]' | sort)
actual=$(dig +short NS "$domain" @1.1.1.1 | sed 's/\.$//' | sort)

if [ "$expected" = "$actual" ]; then
  echo "${domain} points to the Route 53 zone."
  exit 0
fi

cat >> "${GITHUB_STEP_SUMMARY:-/dev/stdout}" <<MD
## Action needed: point ${domain} to AWS

Set these name servers (NS records) for \`${domain}\` where the domain is managed:

\`\`\`
${expected}
\`\`\`

This is needed once. Wait until the change is visible, usually within an hour, then run this workflow again.
MD
echo "::error::${domain} does not use the Route 53 name servers yet. See the run summary."
exit 1
