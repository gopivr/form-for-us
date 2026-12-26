# Runs without an AWS account: terraform test
mock_provider "aws" {
  mock_data "aws_availability_zones" {
    defaults = { names = ["us-east-1a", "us-east-1b", "us-east-1c"] }
  }
  mock_data "aws_caller_identity" {
    defaults = { account_id = "123456789012" }
  }
  mock_resource "aws_acm_certificate" {
    defaults = {
      arn = "arn:aws:acm:us-east-1:123456789012:certificate/test"
      domain_validation_options = [{
        domain_name           = "shop.example.com"
        resource_record_name  = "_x.shop.example.com"
        resource_record_type  = "CNAME"
        resource_record_value = "_y.acm-validations.aws"
      }]
    }
  }
  mock_resource "aws_acm_certificate_validation" {
    defaults = { certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/test" }
  }
  mock_resource "aws_iam_role" {
    defaults = { arn = "arn:aws:iam::123456789012:role/test" }
  }
  mock_resource "aws_lb" {
    defaults = { arn = "arn:aws:elasticloadbalancing:us-east-1:123456789012:loadbalancer/app/test/1" }
  }
  mock_resource "aws_lb_target_group" {
    defaults = { arn = "arn:aws:elasticloadbalancing:us-east-1:123456789012:targetgroup/test/1" }
  }
  mock_resource "aws_lb_listener" {
    defaults = { arn = "arn:aws:elasticloadbalancing:us-east-1:123456789012:listener/app/test/1/1" }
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

variables {
  domain_name = "shop.example.com"
  alert_email = "alerts@example.com"
}

run "on" {
  assert {
    condition     = length(aws_lb.main) == 1 && length(aws_ecs_cluster.main) == 1
    error_message = "The load balancer and cluster must exist while running."
  }
  assert {
    condition     = length(aws_cloudfront_distribution.main.origin) == 2
    error_message = "CloudFront must serve the UI and the API while running."
  }
  assert {
    condition     = aws_scheduler_schedule.keep_db_stopped.state == "DISABLED"
    error_message = "Nothing may stop the database while running."
  }
}

run "off" {
  variables {
    running = false
  }

  assert {
    condition     = length(aws_lb.main) == 0 && length(aws_ecs_cluster.main) == 0 && length(aws_cloudfront_vpc_origin.api) == 0
    error_message = "Resources billed by the hour must be gone while off."
  }
  assert {
    condition     = length(aws_cloudfront_distribution.main.origin) == 1
    error_message = "CloudFront must stop using the load balancer while off."
  }
  assert {
    condition     = aws_route53_zone.main.name_servers == run.on.name_servers && aws_db_instance.main.address == run.on.db_host
    error_message = "Turning off must keep the same DNS zone and database."
  }
  assert {
    condition     = aws_scheduler_schedule.keep_db_stopped.state == "ENABLED"
    error_message = "The database must be kept stopped while off."
  }
}
