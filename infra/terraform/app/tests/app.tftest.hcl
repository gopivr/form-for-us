# Runs without an AWS account: terraform test
mock_provider "aws" {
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
  mock_data "aws_ssm_parameter" {
    defaults = { insecure_value = "{\"zones\":{\"example.com\":{\"zone_id\":\"ZCOM\"},\"example.in\":{\"zone_id\":\"ZIN\"}}}" }
  }
  mock_resource "aws_acm_certificate" {
    defaults = {
      arn = "arn:aws:acm:us-east-1:123456789012:certificate/redirect"
      domain_validation_options = [{
        domain_name           = "example.in"
        resource_record_name  = "_x.example.in"
        resource_record_type  = "CNAME"
        resource_record_value = "_y.acm-validations.aws"
      }]
    }
  }
  mock_resource "aws_acm_certificate_validation" {
    defaults = { certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/redirect" }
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
  target = data.aws_ssm_parameter.platform
  values = {
    insecure_value = "{\"vpc_id\":\"vpc-1\",\"vpc_link_id\":\"link1\",\"vpc_link_security_group_id\":\"sg-link\",\"namespace_id\":\"ns-1\",\"cluster_name\":\"platform\",\"public_subnet_ids\":[\"subnet-1\",\"subnet-2\"],\"db_host\":\"db.internal\",\"db_clients_security_group_id\":\"sg-db-clients\"}"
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
}

run "on" {
  assert {
    condition     = contains(aws_cloudfront_distribution.main.origin[*].domain_name, "abc.execute-api.us-east-1.amazonaws.com") && length(aws_cloudfront_distribution.main.origin) == 2
    error_message = "CloudFront must serve the UI and the API while running."
  }
}

run "off" {
  variables {
    running = false
  }

  assert {
    condition     = length(aws_cloudfront_distribution.main.origin) == 1
    error_message = "CloudFront must stop using API Gateway while off."
  }
}

run "redirects" {
  variables {
    redirect_domains = "example.in, www.shop.example.com, shop.example.com"
  }

  assert {
    condition     = toset(keys(aws_cloudfront_distribution.redirect)) == toset(["example.in", "www.shop.example.com"])
    error_message = "Every other domain needs a redirect, but not the main one."
  }
  assert {
    condition     = aws_route53_record.redirect["example.in A"].zone_id == "ZIN" && aws_route53_record.redirect["www.shop.example.com A"].zone_id == "Z123"
    error_message = "Records belong in the closest zone."
  }
  assert {
    condition     = strcontains(aws_cloudfront_function.redirect[0].code, "https://shop.example.com'")
    error_message = "Visitors must be sent to the main domain."
  }
}

run "no_redirects" {
  assert {
    condition     = length(aws_cloudfront_distribution.redirect) == 0 && length(aws_cloudfront_function.redirect) == 0
    error_message = "Redirects are optional."
  }
}

run "foreign_redirect" {
  command = plan
  variables {
    redirect_domains = "other.org"
  }
  expect_failures = [aws_acm_certificate.redirect]
}
