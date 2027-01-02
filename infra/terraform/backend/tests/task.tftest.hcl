# Runs without an AWS account: terraform test
mock_provider "aws" {
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{}" }
  }
  mock_resource "aws_iam_role" {
    defaults = { arn = "arn:aws:iam::123456789012:role/test" }
  }
  mock_resource "aws_ecs_task_definition" {
    defaults = { arn = "arn:aws:ecs:us-east-1:123456789012:task-definition/test:1" }
  }
}

override_data {
  target = data.aws_ssm_parameter.platform
  values = {
    insecure_value = "{\"vpc_id\":\"vpc-1\",\"vpc_link_id\":\"link1\",\"vpc_link_security_group_id\":\"sg-link\",\"namespace_id\":\"ns-1\",\"cluster_name\":\"platform\",\"public_subnet_ids\":[\"subnet-1\",\"subnet-2\"],\"db_host\":\"db.internal\",\"db_clients_security_group_id\":\"sg-db-clients\"}"
  }
}

override_data {
  target = data.terraform_remote_state.app
  values = {
    outputs = {
      domain_name           = "shop.example.com"
      db_admin_password_arn = "arn:aws:ssm:us-east-1:123456789012:parameter/farmforus/database-admin-password"
      secret_arns = {
        for k in ["db/authorization", "db/web", "keycloak-admin", "jwt", "origin"] : k => "arn:aws:ssm:us-east-1:123456789012:parameter/farmforus/${k}"
      }
      image_urls = {
        for k in ["db-bootstrap", "keycloak", "marketplace-service", "api-gateway"] : k => "registry/${k}"
      }
      task_security_group_id = "sg-1"
      discovery_service_arn  = "arn:aws:servicediscovery:us-east-1:123456789012:service/srv-1"
    }
  }
}

variables {
  state_bucket = "test"
  image_tag    = "abc"
}

run "task" {
  assert {
    condition     = length(jsondecode(aws_ecs_task_definition.main.container_definitions)) == 4
    error_message = "Expected the bootstrap container, Keycloak, the marketplace service and the API gateway."
  }
  assert {
    condition = alltrue([
      for c in jsondecode(aws_ecs_task_definition.main.container_definitions) : endswith(c.image, ":abc")
    ])
    error_message = "Every container must run the requested image tag."
  }
  assert {
    condition     = contains(one(aws_ecs_service.main.network_configuration).security_groups, "sg-db-clients")
    error_message = "The task must be allowed to connect to the shared database."
  }
  assert {
    condition     = length(aws_ssm_parameter.optional) == 0
    error_message = "Optional secrets must not be created when empty."
  }
}

run "optional_secret" {
  variables {
    paystack_secret_key = "test-key"
  }
  assert {
    condition     = strcontains(aws_ecs_task_definition.main.container_definitions, "PAYSTACK_SECRET_KEY")
    error_message = "The Paystack key must reach the marketplace service when it is set."
  }
}
