output "project" {
  value = var.project
}

output "running" {
  value = var.running
}

output "domain_name" {
  value = var.domain_name
}

output "name_servers" {
  value = aws_route53_zone.main.name_servers
}

output "ui_bucket" {
  value = aws_s3_bucket.ui.bucket
}

output "distribution_id" {
  value = aws_cloudfront_distribution.main.id
}

# Everything below is read by the backend stack.
output "db_host" {
  value = aws_db_instance.main.address
}

output "secret_arns" {
  value = { for k, p in aws_ssm_parameter.secret : k => p.arn }
}

output "image_urls" {
  value = { for k, r in aws_ecr_repository.main : k => r.repository_url }
}

output "public_subnet_ids" {
  value = aws_subnet.public[*].id
}

output "task_security_group_id" {
  value = aws_security_group.tasks.id
}

output "cluster_name" {
  value = one(aws_ecs_cluster.main[*].name)
}

output "target_group_arns" {
  value = { for k, t in aws_lb_target_group.main : k => t.arn }
}
