#!/usr/bin/env bash
# Uploads frontend/dist. Run from the repository root after the build.
set -euo pipefail
infra/scripts/tf-init.sh foundation
outputs=$(terraform -chdir=infra/terraform/foundation output -json)
bucket=$(jq -r '.ui_bucket.value // empty' <<<"$outputs")
distribution=$(jq -r '.distribution_id.value // empty' <<<"$outputs")
if [ -z "$bucket" ] || [ -z "$distribution" ]; then
  echo "::notice::The infrastructure does not exist yet, so nothing was published. Run the Foundation workflow first."
  exit 0
fi

# Files in assets/ have a content hash in their name, so browsers can keep them.
# index.html goes last: it must not point to files that are not there yet.
aws s3 sync frontend/dist/assets "s3://${bucket}/assets" --cache-control "public,max-age=31536000,immutable" --no-progress
aws s3 sync frontend/dist "s3://${bucket}" --delete --exclude "assets/*" --exclude index.html \
  --cache-control "public,max-age=3600" --no-progress
aws s3 cp frontend/dist/index.html "s3://${bucket}/index.html" --cache-control "no-cache"
aws cloudfront create-invalidation --distribution-id "$distribution" --paths "/*" --query Invalidation.Id --output text
