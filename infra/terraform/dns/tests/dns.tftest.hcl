# Runs without an AWS account: terraform test
mock_provider "aws" {
  mock_data "aws_ssm_parameter" {
    defaults = { insecure_value = "{\"zones\":{\"example.com\":{\"zone_id\":\"ZMAIN\"},\"eu.example.com\":{\"zone_id\":\"ZEU\"},\"example.in\":{\"zone_id\":\"ZIN\"}}}" }
  }
  mock_resource "aws_route53_zone" {
    defaults = { zone_id = "ZOWN", name_servers = ["ns-1.awsdns.com", "ns-2.awsdns.com"] }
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
}

run "own_zone" {
  variables {
    domain_name = "shop.example.com"
  }
  assert {
    condition     = aws_route53_record.name_servers[0].zone_id == "ZMAIN" && length(aws_route53_record.name_servers[0].records) == 2
    error_message = "The platform's zone must point to the site's own name servers."
  }
  assert {
    condition     = output.zone_id == "ZOWN" && aws_route53_record.certificate.zone_id == "ZOWN"
    error_message = "The records of the site belong in its own zone."
  }
  assert {
    condition     = output.certificate_arn == "arn:aws:acm:us-east-1:123456789012:certificate/test"
    error_message = "The other stacks need the validated certificate."
  }
}

run "domain_itself" {
  state_key = "main"
  variables {
    domain_name = "example.com"
  }
  assert {
    condition     = length(aws_route53_zone.main) == 0 && output.zone_id == "ZMAIN"
    error_message = "A site on the domain itself uses the platform's zone."
  }
}

run "second_domain" {
  state_key = "second"
  variables {
    domain_name = "example.in"
  }
  assert {
    condition     = length(aws_route53_zone.main) == 0 && output.zone_id == "ZIN"
    error_message = "Each site uses the zone of its own domain."
  }
}

run "closest_domain" {
  state_key = "closest"
  variables {
    domain_name = "shop.eu.example.com"
  }
  assert {
    condition     = aws_route53_record.name_servers[0].zone_id == "ZEU"
    error_message = "The closest domain above the site must point to it."
  }
}

run "foreign_domain" {
  command   = plan
  state_key = "foreign"
  variables {
    domain_name = "other.org"
  }
  expect_failures = [data.aws_ssm_parameter.platform_dns]
}
