# API Gateway passes /api requests to the Fargate task. It is charged per request
# (about $1 per million), and has no fixed cost.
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
  connection_id        = local.platform.vpc_link_id # shared
  timeout_milliseconds = 30000                      # the maximum
}

# ECS registers the address of the running task here, and API Gateway looks it up.
resource "aws_service_discovery_service" "gateway" {
  name          = var.project
  force_destroy = true

  dns_config {
    namespace_id = local.platform.namespace_id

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

resource "aws_security_group" "tasks" {
  name        = "${var.project}-tasks"
  description = "Fargate tasks"
  vpc_id      = local.platform.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "tasks_from_api_gateway" {
  security_group_id            = aws_security_group.tasks.id
  referenced_security_group_id = local.platform.vpc_link_security_group_id
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}

resource "aws_vpc_security_group_egress_rule" "tasks_out" {
  security_group_id = aws_security_group.tasks.id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}
