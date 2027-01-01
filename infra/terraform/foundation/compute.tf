locals {
  images = toset(["db-bootstrap", "keycloak", "marketplace-service", "api-gateway"])
}

# Kept while the environment is off, so a rebuild does not have to rebuild images.
resource "aws_ecr_repository" "main" {
  for_each = local.images

  name         = "${var.project}/${each.key}"
  force_delete = true # images can be built again
}

resource "aws_ecr_lifecycle_policy" "main" {
  for_each = local.images

  repository = aws_ecr_repository.main[each.key].name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep the last 3 images"
      selection    = { tagStatus = "any", countType = "imageCountMoreThan", countNumber = 3 }
      action       = { type = "expire" }
    }]
  })
}

resource "aws_ecs_cluster" "main" {
  count = var.running ? 1 : 0

  name = var.project
}

resource "aws_ecs_cluster_capacity_providers" "main" {
  count = var.running ? 1 : 0

  cluster_name       = aws_ecs_cluster.main[0].name
  capacity_providers = ["FARGATE", "FARGATE_SPOT"]
}

# API Gateway passes /api requests to the Fargate task. It is charged per request
# (about $1 per million); a load balancer costs at least $16 a month.
resource "aws_apigatewayv2_api" "main" {
  name          = var.project
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_stage" "main" {
  api_id      = aws_apigatewayv2_api.main.id
  name        = "$default"
  auto_deploy = true

  # Limits the cost of a flood of requests. The API gateway service has a limit per visitor.
  default_route_settings {
    throttling_rate_limit  = 100
    throttling_burst_limit = 200
  }
}

resource "aws_apigatewayv2_route" "api" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "ANY /api/{proxy+}"
  target    = "integrations/${aws_apigatewayv2_integration.task.id}"
}

resource "aws_apigatewayv2_integration" "task" {
  api_id               = aws_apigatewayv2_api.main.id
  integration_type     = "HTTP_PROXY"
  integration_method   = "ANY"
  integration_uri      = aws_service_discovery_service.gateway.arn
  connection_type      = "VPC_LINK"
  connection_id        = aws_apigatewayv2_vpc_link.main.id
  timeout_milliseconds = 30000 # the maximum
}

resource "aws_apigatewayv2_vpc_link" "main" {
  name               = var.project
  subnet_ids         = aws_subnet.private[*].id
  security_group_ids = [aws_security_group.vpc_link.id]
}

# ECS registers the address of the running task here, and API Gateway looks it up.
resource "aws_service_discovery_private_dns_namespace" "main" {
  name = "${var.project}.internal"
  vpc  = aws_vpc.main.id
}

resource "aws_service_discovery_service" "gateway" {
  name          = "api-gateway"
  force_destroy = true

  dns_config {
    namespace_id = aws_service_discovery_private_dns_namespace.main.id

    dns_records {
      type = "SRV" # also tells API Gateway the port
      ttl  = 10
    }
  }

  # ECS reports the result of the container health checks.
  health_check_custom_config {}

  # Terraform can misread the empty block as a change and replace the service,
  # which would cut off the running task.
  lifecycle {
    ignore_changes = [health_check_custom_config]
  }
}
