#!/usr/bin/env bash
# Usage: images.sh tag | missing | build IMAGE...
# Run from the repository root.
set -euo pipefail
images="db-bootstrap keycloak web-api api-gateway account-service catalog-service supply-service commerce-service fulfillment-service"

# A hash of everything that goes into the images. The same source always gives
# the same tag, so a rebuild of the environment reuses existing images.
image_tag() {
  git ls-tree -r HEAD -- backend infra/docker frontend/server frontend/package.json frontend/package-lock.json |
    sha256sum | cut -c1-16
}

case "$1" in
  tag) image_tag ;;
  missing)
    tag=$(image_tag)
    for image in $images; do
      if ! out=$(aws ecr describe-images --repository-name "fresveg/${image}" --image-ids "imageTag=${tag}" 2>&1); then
        [[ "$out" == *ImageNotFoundException* ]] || { echo "$out" >&2; exit 1; }
        printf '%s ' "$image"
      fi
    done
    ;;
  build)
    shift
    tag=$(image_tag)
    for image in "$@"; do
      args=(--file "infra/docker/${image}.Dockerfile")
      case "$image" in
        db-bootstrap) args=(--file infra/docker/db-bootstrap/Dockerfile .) ;;
        web-api) args+=(frontend) ;;
        keycloak) args+=(backend) ;;
        *) args=(--file infra/docker/java-service.Dockerfile --build-arg "MODULE=${image}" backend) ;;
      esac
      echo "::group::${image}"
      docker build --tag "${REGISTRY}/fresveg/${image}:${tag}" "${args[@]}"
      [ "${PUSH:-true}" = false ] || docker push "${REGISTRY}/fresveg/${image}:${tag}"
      echo "::endgroup::"
    done
    ;;
  *) echo "Unknown command: $1" >&2; exit 2 ;;
esac
