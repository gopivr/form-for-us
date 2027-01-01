locals {
  db_identifier = "${var.project}-db"

  # One password per database role (fresveg_<name>). The db-bootstrap container
  # creates the roles and applies these passwords.
  db_roles = toset(["authorization", "web"])

  secrets = merge(
    { for r in local.db_roles : "db/${r}" => random_password.secret[r].result },
    {
      "db/master"      = random_password.secret["master"].result
      "keycloak-admin" = random_password.secret["keycloak-admin"].result
      "jwt"            = random_password.secret["jwt"].result
      "origin"         = random_password.secret["origin"].result # proves that a request came through CloudFront
    },
  )
}

resource "random_password" "secret" {
  for_each = setunion(local.db_roles, ["master", "keycloak-admin", "jwt", "origin"])

  length  = 40
  special = false
}

# Standard SSM parameters are free; Secrets Manager charges $0.40 per secret.
resource "aws_ssm_parameter" "secret" {
  for_each = nonsensitive(toset(keys(local.secrets)))

  name  = "/${var.project}/${each.key}"
  type  = "SecureString"
  value = local.secrets[each.key]
}

resource "aws_db_subnet_group" "main" {
  name       = var.project
  subnet_ids = aws_subnet.private[*].id
}

resource "aws_db_instance" "main" {
  identifier     = local.db_identifier
  engine         = "postgres"
  engine_version = "17"
  instance_class = "db.t4g.micro"

  allocated_storage = 20
  storage_type      = "gp3"
  storage_encrypted = true

  db_name  = "fresveg"
  username = "fresveg_master"
  password = random_password.secret["master"].result

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.db.id]
  publicly_accessible    = false
  multi_az               = false

  backup_retention_period   = var.db_backup_days
  copy_tags_to_snapshot     = true
  deletion_protection       = !var.delete_database
  apply_immediately         = var.delete_database
  skip_final_snapshot       = var.db_final_snapshot == ""
  final_snapshot_identifier = var.db_final_snapshot == "" ? null : var.db_final_snapshot
}

# AWS starts a stopped database again after 7 days. While the environment is
# off, this hourly schedule stops it again. The call fails harmlessly if the
# database is already stopped.
resource "aws_scheduler_schedule" "keep_db_stopped" {
  name                = "${var.project}-keep-db-stopped"
  state               = var.running ? "DISABLED" : "ENABLED"
  schedule_expression = "rate(1 hour)"

  flexible_time_window {
    mode = "OFF"
  }

  target {
    arn      = "arn:aws:scheduler:::aws-sdk:rds:stopDBInstance"
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ DbInstanceIdentifier = local.db_identifier })

    retry_policy {
      maximum_retry_attempts = 0
    }
  }
}

data "aws_caller_identity" "current" {}

resource "aws_iam_role" "scheduler" {
  name = "${var.project}-scheduler"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "scheduler.amazonaws.com" }
      Condition = { StringEquals = { "aws:SourceAccount" = data.aws_caller_identity.current.account_id } }
    }]
  })
}

resource "aws_iam_role_policy" "scheduler" {
  name = "stop-database"
  role = aws_iam_role.scheduler.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "rds:StopDBInstance"
      Resource = "arn:aws:rds:us-east-1:${data.aws_caller_identity.current.account_id}:db:${local.db_identifier}"
    }]
  })
}
