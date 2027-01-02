data "terraform_remote_state" "app" {
  backend = "s3"

  config = {
    bucket = var.state_bucket
    key    = "app.tfstate"
    region = "us-east-1"
  }
}

# The shared parts, written by the platform (gopivr/aws-platform).
data "aws_ssm_parameter" "platform" {
  name = "/platform/config"
}

locals {
  app      = data.terraform_remote_state.app.outputs
  platform = jsondecode(data.aws_ssm_parameter.platform.insecure_value)

  optional_secrets = {
    PAYSTACK_SECRET_KEY = var.paystack_secret_key
    NOTIFY_WEBHOOK_URL  = var.notify_webhook_url
  }
}

resource "aws_ssm_parameter" "optional" {
  for_each = toset([for k, v in local.optional_secrets : k if nonsensitive(v != "")])

  name  = "/${var.project}/optional/${each.key}"
  type  = "SecureString"
  value = local.optional_secrets[each.key]
}

resource "aws_cloudwatch_log_group" "main" {
  name              = "/${var.project}/backend"
  retention_in_days = 7
}

data "aws_iam_policy_document" "ecs_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

# Used by ECS itself to pull images, read secrets and write logs.
resource "aws_iam_role" "execution" {
  name               = "${var.project}-ecs-execution"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
}

resource "aws_iam_role_policy_attachment" "execution" {
  role       = aws_iam_role.execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "execution_secrets" {
  name = "read-secrets"
  role = aws_iam_role.execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = "ssm:GetParameters"
      Resource = concat(
        values(local.app.secret_arns),
        [local.app.db_admin_password_arn],
        [for p in aws_ssm_parameter.optional : p.arn],
      )
    }]
  })
}

# Used by the containers. Only allows "aws ecs execute-command" sessions.
resource "aws_iam_role" "task" {
  name               = "${var.project}-ecs-task"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
}

resource "aws_iam_role_policy" "task_exec" {
  name = "ecs-exec"
  role = aws_iam_role.task.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "ssmmessages:CreateControlChannel",
        "ssmmessages:CreateDataChannel",
        "ssmmessages:OpenControlChannel",
        "ssmmessages:OpenDataChannel",
      ]
      Resource = "*"
    }]
  })
}

resource "aws_ecs_task_definition" "main" {
  family                   = var.project
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 512
  memory                   = 2048
  execution_role_arn       = aws_iam_role.execution.arn
  task_role_arn            = aws_iam_role.task.arn
  container_definitions    = jsonencode(local.container_definitions)

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "ARM64" # 20% cheaper than x86
  }

  depends_on = [
    aws_iam_role_policy_attachment.execution,
    aws_iam_role_policy.execution_secrets,
  ]
}

resource "aws_ecs_service" "main" {
  name                   = var.project
  cluster                = local.platform.cluster_name
  task_definition        = aws_ecs_task_definition.main.arn
  desired_count          = 1
  enable_execute_command = true
  propagate_tags         = "SERVICE"

  wait_for_steady_state = true

  # Required for changing use_spot on a running service.
  force_new_deployment = true

  capacity_provider_strategy {
    capacity_provider = var.use_spot ? "FARGATE_SPOT" : "FARGATE"
    weight            = 1
  }

  network_configuration {
    subnets          = local.platform.public_subnet_ids
    security_groups  = [local.app.task_security_group_id, local.platform.db_clients_security_group_id]
    assign_public_ip = true
  }

  service_registries {
    registry_arn   = local.app.discovery_service_arn
    container_name = "api-gateway"
    container_port = 8080
  }

  # Start the new task before stopping the old one, and go back if it fails.
  deployment_minimum_healthy_percent = 100
  deployment_maximum_percent         = 200

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  timeouts {
    create = "40m"
    update = "40m"
  }

  depends_on = [aws_iam_role_policy.task_exec]
}
