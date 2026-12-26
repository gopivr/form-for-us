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
  target = data.terraform_remote_state.foundation
  values = {
    outputs = {
      domain_name = "shop.example.com"
      db_host     = "db.internal"
      secret_arns = {
        for k in [
          "db/master", "keycloak-admin", "jwt", "db/authorization", "db/web",
          "db/account", "db/account_migrator", "db/catalog", "db/catalog_migrator",
          "db/supply", "db/supply_migrator", "db/commerce", "db/commerce_migrator",
          "db/fulfillment", "db/fulfillment_migrator",
        ] : k => "arn:aws:ssm:us-east-1:123456789012:parameter/fresveg/${k}"
      }
      image_urls = {
        for k in [
          "db-bootstrap", "keycloak", "web-api", "api-gateway",
          "account-service", "catalog-service", "supply-service", "commerce-service", "fulfillment-service",
        ] : k => "registry/${k}"
      }
      public_subnet_ids      = ["subnet-1", "subnet-2"]
      task_security_group_id = "sg-1"
      cluster_name           = "fresveg"
      target_group_arns = {
        web     = "arn:aws:elasticloadbalancing:us-east-1:123456789012:targetgroup/web/1"
        gateway = "arn:aws:elasticloadbalancing:us-east-1:123456789012:targetgroup/gateway/1"
      }
    }
  }
}

variables {
  state_bucket = "test"
  image_tag    = "abc"
}

run "task" {
  assert {
    condition     = length(jsondecode(aws_ecs_task_definition.main.container_definitions)) == 9
    error_message = "Expected the bootstrap container and eight services. Fargate allows at most 10."
  }
  assert {
    condition = alltrue([
      for c in jsondecode(aws_ecs_task_definition.main.container_definitions) : endswith(c.image, ":abc")
    ])
    error_message = "Every container must run the requested image tag."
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
    error_message = "The Paystack key must reach the web API when it is set."
  }
}
