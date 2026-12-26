# All containers run in one Fargate task and talk over localhost, as in local
# development. One task needs one public IP and shares its spare memory, which
# is what keeps nine containers within the budget.
#
# Measured with these settings and a 3 GB limit: about 1.9 GB used.

locals {
  site_url  = "https://${local.foundation.domain_name}"
  issuer    = "${local.site_url}/realms/fresveg"
  jdbc_url  = "jdbc:postgresql://${local.foundation.db_host}:5432/fresveg"
  java_opts = "-XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k -Xmx160m"

  spring_env = {
    JAVA_OPTS                       = local.java_opts
    OIDC_ISSUER_URI                 = local.issuer
    OIDC_JWK_SET_URI                = "http://localhost:8180/realms/fresveg/protocol/openid-connect/certs"
    OTEL_TRACES_SAMPLER_PROBABILITY = "0" # there is no trace collector
    ACCOUNT_BASE_URL                = "http://localhost:8081"
    CATALOG_BASE_URL                = "http://localhost:8082"
    SUPPLY_BASE_URL                 = "http://localhost:8083"
    COMMERCE_BASE_URL               = "http://localhost:8084"
    FULFILLMENT_BASE_URL            = "http://localhost:8085"
    MARKETPLACE_BASE_URL            = "http://localhost:8086"
  }

  domain_services = {
    account     = 8081
    catalog     = 8082
    supply      = 8083
    commerce    = 8084
    fulfillment = 8085
  }

  # Listen on 127.0.0.1 by default, so they are not reachable from outside the task.
  domain_containers = {
    for name, port in local.domain_services : "${name}-service" => {
      environment = merge(local.spring_env, {
        OIDC_AUDIENCE = "fresveg-${name}"
        DB_URL        = "${local.jdbc_url}?sslmode=require"
        DB_POOL_SIZE  = "3"
      })
      secrets = {
        DB_PASSWORD           = local.foundation.secret_arns["db/${name}"]
        MIGRATION_DB_PASSWORD = local.foundation.secret_arns["db/${name}_migrator"]
      }
      health = { port = port, path = "/actuator/health" }
    }
  }

  containers = merge(local.domain_containers, {
    api-gateway = {
      environment = merge(local.spring_env, {
        SERVER_ADDRESS          = "0.0.0.0"
        OIDC_AUDIENCE           = "fresveg-gateway"
        GATEWAY_ALLOWED_ORIGINS = local.site_url
        GATEWAY_TRUSTED_PROXIES = "2" # CloudFront and the load balancer
      })
      secrets = {}
      health  = { port = 8080, path = "/actuator/health" }
    }

    # Not routed by the load balancer: only the services in this task use it.
    keycloak = {
      environment = {
        KC_HTTP_ENABLED             = "true"
        KC_HTTP_PORT                = "8180"
        KC_HOSTNAME                 = local.site_url
        KC_DB_URL                   = "${local.jdbc_url}?currentSchema=authorization&sslmode=require"
        KC_DB_USERNAME              = "fresveg_authorization"
        KC_DB_POOL_MAX_SIZE         = "10"
        KC_BOOTSTRAP_ADMIN_USERNAME = "admin"
        JAVA_OPTS_KC_HEAP           = "-Xms64m -Xmx384m"
        JAVA_OPTS_APPEND            = "-XX:-UseG1GC -XX:+UseSerialGC -XX:TieredStopAtLevel=1"
      }
      secrets = {
        KC_DB_PASSWORD              = local.foundation.secret_arns["db/authorization"]
        KC_BOOTSTRAP_ADMIN_PASSWORD = local.foundation.secret_arns["keycloak-admin"]
      }
      health = { port = 9000, path = "/health/ready" }
    }

    # The API of the web app.
    marketplace-service = {
      environment = {
        JAVA_OPTS        = local.java_opts
        DB_URL           = "jdbc:postgresql://${local.foundation.db_host}:5432/fresveg_db?sslmode=require"
        DB_POOL_SIZE     = "5"
        SITE_URL         = local.site_url
        OIDC_ISSUER_URI  = local.issuer
        OIDC_JWK_SET_URI = local.spring_env.OIDC_JWK_SET_URI
        KEYCLOAK_URL     = "http://localhost:8180"
      }
      secrets = merge(
        {
          DB_PASSWORD             = local.foundation.secret_arns["db/web"]
          OTP_SECRET              = local.foundation.secret_arns["jwt"]
          KEYCLOAK_ADMIN_PASSWORD = local.foundation.secret_arns["keycloak-admin"]
        },
        { for k, p in aws_ssm_parameter.optional : k => p.arn },
      )
      health = { port = 8086, path = "/actuator/health" }
    }
  })

  # Creates roles and schemas, then exits. Everything else waits for it.
  bootstrap_container = {
    name      = "db-bootstrap"
    image     = "${local.foundation.image_urls["db-bootstrap"]}:${var.image_tag}"
    essential = false
    environment = [
      { name = "PGDATABASE", value = "fresveg" },
      { name = "PGHOST", value = local.foundation.db_host },
      { name = "PGUSER", value = "fresveg_master" },
    ]
    secrets = concat(
      [{ name = "PGPASSWORD", valueFrom = local.foundation.secret_arns["db/master"] }],
      [
        for key, arn in local.foundation.secret_arns :
        { name = "ROLE_PW_${trimprefix(key, "db/")}", valueFrom = arn }
        if startswith(key, "db/") && key != "db/master"
      ],
    )
    logConfiguration = local.log_configuration["db-bootstrap"]
  }

  log_configuration = {
    for name in keys(local.foundation.image_urls) : name => {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.main.name
        awslogs-region        = "us-east-1"
        awslogs-stream-prefix = name
      }
    }
  }

  container_definitions = concat([local.bootstrap_container], [
    for name, c in local.containers : {
      name         = name
      image        = "${local.foundation.image_urls[name]}:${var.image_tag}"
      essential    = true
      environment  = [for k, v in c.environment : { name = k, value = v }]
      secrets      = [for k, v in c.secrets : { name = k, valueFrom = v }]
      portMappings = name == "api-gateway" ? [{ containerPort = c.health.port, protocol = "tcp" }] : []
      dependsOn    = [{ containerName = "db-bootstrap", condition = "SUCCESS" }]
      stopTimeout  = 30

      healthCheck = {
        # The images have no curl, but all have bash.
        command = ["CMD", "bash", "-c", join(" && ", [
          "exec 3<>/dev/tcp/127.0.0.1/${c.health.port}",
          "printf 'GET ${c.health.path} HTTP/1.0\\r\\nHost: localhost\\r\\n\\r\\n' >&3",
          "head -1 <&3 | grep -q 200",
        ])]
        interval    = 30
        timeout     = 10
        retries     = 5
        startPeriod = 300
      }

      logConfiguration = local.log_configuration[name]
    }
  ])
}
