# Creates database roles, schemas and passwords before the services start.
# Build context: repository root.
FROM liquibase/liquibase:4.33 AS liquibase

FROM postgres:17
COPY --from=liquibase /opt/java/openjdk /opt/java/openjdk
COPY --from=liquibase /liquibase /liquibase
ENV JAVA_HOME=/opt/java/openjdk PATH="/liquibase:/opt/java/openjdk/bin:${PATH}"
# RDS requires TLS; this is its certificate authority bundle.
ADD --chmod=644 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /usr/local/share/rds.pem
COPY backend/database /workspace/database
COPY --chmod=755 infra/docker/db-bootstrap/bootstrap.sh /workspace/bootstrap.sh
WORKDIR /workspace
USER postgres
ENTRYPOINT ["/workspace/bootstrap.sh"]
