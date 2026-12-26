# Production-mode Keycloak with the FresVeg realm. Build context: backend/.
ARG KEYCLOAK_IMAGE=quay.io/keycloak/keycloak:26.7.4
FROM ${KEYCLOAK_IMAGE}
# Build-time options, so the container starts faster and uses less memory.
ENV KC_DB=postgres KC_HEALTH_ENABLED=true KC_CACHE=local
RUN /opt/keycloak/bin/kc.sh build
COPY infrastructure/keycloak/fresveg-realm.json /opt/keycloak/data/import/fresveg-realm.json
# The realm is imported only if it does not exist yet.
CMD ["start", "--optimized", "--import-realm"]
