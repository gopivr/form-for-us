# Runs without an AWS account: terraform test
mock_provider "aws" {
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
}

variables {
  domain_name = "shop.example.com"
}

run "dns" {
  assert {
    condition     = aws_route53_record.certificate.name == "_x.shop.example.com"
    error_message = "The record that validates the certificate must be in the zone."
  }
  assert {
    condition     = output.certificate_arn == "arn:aws:acm:us-east-1:123456789012:certificate/test"
    error_message = "The other stacks need the validated certificate."
  }
}
