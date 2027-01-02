#!/usr/bin/env bash
# Creates the certificate. AWS renews it only while the site uses it, so after a
# long time without infrastructure it may have expired and is replaced here.
set -euo pipefail
cd "$(dirname "$0")/../terraform/dns"
options=()
arn=$(terraform output -json | jq -r '.certificate_arn.value // empty')
if [ -n "$arn" ]; then
  status=$(aws acm describe-certificate --certificate-arn "$arn" --query Certificate.Status --output text)
  echo "The certificate is ${status}."
  [ "$status" = EXPIRED ] && options=(-replace=aws_acm_certificate.main)
fi
terraform apply -auto-approve -lock-timeout=10m "${options[@]}"
