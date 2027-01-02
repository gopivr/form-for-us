output "task_definition_arn" {
  value = aws_ecs_task_definition.main.arn
}

output "cluster_name" {
  value = local.platform.cluster_name
}
