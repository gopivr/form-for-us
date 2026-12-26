locals {
  images = toset([
    "db-bootstrap", "keycloak", "marketplace-service", "api-gateway",
    "account-service", "catalog-service", "supply-service", "commerce-service", "fulfillment-service",
  ])
}

# Kept while the environment is off, so a rebuild does not have to rebuild images.
resource "aws_ecr_repository" "main" {
  for_each = local.images

  name = "${var.project}/${each.key}"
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

# Internal: only CloudFront reaches it, through a VPC origin. This saves two
# public IPv4 addresses ($7.30 a month) and keeps the API off the open internet.
resource "aws_lb" "main" {
  count = var.running ? 1 : 0

  name               = var.project
  internal           = true
  load_balancer_type = "application"
  subnets            = aws_subnet.private[*].id
  security_groups    = [aws_security_group.alb.id]
  idle_timeout       = 60

  # Deleted only after CloudFront has stopped using it. See aws_cloudfront_vpc_origin.api.
  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_lb_target_group" "main" {
  count = var.running ? 1 : 0

  name                 = "${var.project}-gateway"
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  vpc_id               = aws_vpc.main.id
  deregistration_delay = 30

  health_check {
    path                = "/actuator/health"
    interval            = 30
    timeout             = 10
    healthy_threshold   = 2
    unhealthy_threshold = 5
  }

  # Deleted only after CloudFront has stopped using it. See aws_cloudfront_vpc_origin.api.
  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_lb_listener" "http" {
  count = var.running ? 1 : 0

  load_balancer_arn = aws_lb.main[0].arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.main[0].arn
  }

  # Deleted only after CloudFront has stopped using it. See aws_cloudfront_vpc_origin.api.
  lifecycle {
    create_before_destroy = true
  }
}
