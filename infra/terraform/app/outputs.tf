output "project" {
  value = var.project
}

output "running" {
  value = var.running
}

output "domain_name" {
  value = var.domain_name
}

output "ui_bucket" {
  value = aws_s3_bucket.ui.bucket
}

output "distribution_id" {
  value = aws_cloudfront_distribution.main.id
}

output "db_reset_task" {
  value = aws_ecs_task_definition.db_reset.arn
}

# Everything below is read by the backend stack.
output "db_admin_password_arn" {
  value = local.db_admin_password_arn
}

output "secret_arns" {
  value = { for k, p in aws_ssm_parameter.secret : k => p.arn }
}

output "image_urls" {
  value = { for k, r in aws_ecr_repository.main : k => r.repository_url }
}

output "task_security_group_id" {
  value = aws_security_group.tasks.id
}

output "discovery_service_arn" {
  value = aws_service_discovery_service.gateway.arn
}
