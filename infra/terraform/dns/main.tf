# The parts that survive every other pipeline: the zone with its name servers,
# and the validated certificate. No pipeline destroys this stack.

# A new zone would get new name servers, and the domain
# would stop resolving until they were updated at the registrar.
resource "aws_route53_zone" "main" {
  name = var.domain_name

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_acm_certificate" "main" {
  domain_name       = var.domain_name
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

locals {
  certificate_check = one(aws_acm_certificate.main.domain_validation_options)
}

resource "aws_route53_record" "certificate" {
  zone_id         = aws_route53_zone.main.zone_id
  name            = local.certificate_check.resource_record_name
  type            = local.certificate_check.resource_record_type
  records         = [local.certificate_check.resource_record_value]
  ttl             = 300
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "main" {
  certificate_arn         = aws_acm_certificate.main.arn
  validation_record_fqdns = [aws_route53_record.certificate.fqdn]

  timeouts {
    create = "30m"
  }
}
