# Packages one prebuilt Spring Boot jar. Build context: backend/.
# The pipeline runs Maven once for all services, then builds this per MODULE.
FROM eclipse-temurin:25-jre
RUN useradd --system --no-create-home app
WORKDIR /app
COPY --chmod=755 infrastructure/docker/service-entrypoint.sh /app/service-entrypoint.sh
ARG MODULE
COPY ${MODULE}/target/${MODULE}-0.1.0-SNAPSHOT.jar /app/app.jar
USER app
ENTRYPOINT ["/app/service-entrypoint.sh"]
