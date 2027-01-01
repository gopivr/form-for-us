# Runs without an AWS account: terraform test
mock_provider "aws" {
  mock_data "aws_availability_zones" {
    defaults = { names = ["us-east-1a", "us-east-1b", "us-east-1c"] }
  }
  mock_data "aws_caller_identity" {
    defaults = { account_id = "123456789012" }
  }
  mock_resource "aws_iam_role" {
    defaults = { arn = "arn:aws:iam::123456789012:role/test" }
  }
  mock_resource "aws_apigatewayv2_api" {
    defaults = { api_endpoint = "https://abc.execute-api.us-east-1.amazonaws.com" }
  }
  mock_resource "aws_service_discovery_service" {
    defaults = { arn = "arn:aws:servicediscovery:us-east-1:123456789012:service/srv-test" }
  }
  mock_resource "aws_cloudfront_function" {
    defaults = { arn = "arn:aws:cloudfront::123456789012:function/test" }
  }
  mock_resource "aws_cloudfront_distribution" {
    defaults = { arn = "arn:aws:cloudfront::123456789012:distribution/TEST" }
  }
  mock_resource "aws_s3_bucket" {
    defaults = { arn = "arn:aws:s3:::test" }
  }
}

override_data {
  target = data.terraform_remote_state.dns
  values = {
    outputs = {
      zone_id         = "Z123"
      certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/test"
    }
  }
}

variables {
  domain_name = "shop.example.com"
  alert_email = "alerts@example.com"
}

run "on" {
  assert {
    condition     = length(aws_ecs_cluster.main) == 1
    error_message = "The cluster must exist while running."
  }
  assert {
    condition     = contains(aws_cloudfront_distribution.main.origin[*].domain_name, "abc.execute-api.us-east-1.amazonaws.com") && length(aws_cloudfront_distribution.main.origin) == 2
    error_message = "CloudFront must serve the UI and the API while running."
  }
  assert {
    condition     = aws_scheduler_schedule.keep_db_stopped.state == "DISABLED"
    error_message = "Nothing may stop the database while running."
  }
  assert {
    condition     = aws_db_instance.main.deletion_protection && !aws_db_instance.main.skip_final_snapshot
    error_message = "The database must be protected unless it is deleted on purpose."
  }
}

run "off" {
  variables {
    running = false
  }

  assert {
    condition     = length(aws_ecs_cluster.main) == 0
    error_message = "The cluster must be gone while off."
  }
  assert {
    condition     = length(aws_cloudfront_distribution.main.origin) == 1
    error_message = "CloudFront must stop using API Gateway while off."
  }
  assert {
    condition     = aws_db_instance.main.address == run.on.db_host
    error_message = "Turning off must keep the same database."
  }
  assert {
    condition     = aws_scheduler_schedule.keep_db_stopped.state == "ENABLED"
    error_message = "The database must be kept stopped while off."
  }
}

run "delete_database" {
  variables {
    delete_database   = true
    db_final_snapshot = ""
  }

  assert {
    condition     = !aws_db_instance.main.deletion_protection && aws_db_instance.main.skip_final_snapshot
    error_message = "Destroy everything must be able to delete the database."
  }
}
