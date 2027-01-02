# A short task that deletes this app's databases on the shared server. Only the
# Destroy everything workflow runs it.
resource "aws_cloudwatch_log_group" "db_reset" {
  name              = "/${var.project}/db-reset"
  retention_in_days = 7
}

resource "aws_iam_role" "db_reset" {
  name = "${var.project}-db-reset"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy" "db_reset" {
  name = "read-password-and-log"
  role = aws_iam_role.db_reset.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "ssm:GetParameters"
        Resource = local.db_admin_password_arn
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "${aws_cloudwatch_log_group.db_reset.arn}:*"
      },
    ]
  })
}

resource "aws_ecs_task_definition" "db_reset" {
  family                   = "${var.project}-db-reset"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 256
  memory                   = 512
  execution_role_arn       = aws_iam_role.db_reset.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "ARM64"
  }

  container_definitions = jsonencode([{
    name       = "db-reset"
    image      = "public.ecr.aws/docker/library/postgres:17"
    essential  = true
    entryPoint = ["bash", "-c"]
    command    = [file("${path.module}/db-reset.sh")]
    environment = [
      { name = "APP", value = var.project },
      { name = "PGHOST", value = local.platform.db_host },
      { name = "PGUSER", value = "${var.project}_admin" },
      { name = "PGDATABASE", value = "postgres" },
      { name = "PGSSLMODE", value = "require" },
    ]
    secrets = [{ name = "PGPASSWORD", valueFrom = local.db_admin_password_arn }]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.db_reset.name
        awslogs-region        = "us-east-1"
        awslogs-stream-prefix = "db-reset"
      }
    }
  }])

  depends_on = [aws_iam_role_policy.db_reset]
}
