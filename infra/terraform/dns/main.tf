# The parts that survive every workflow: the certificate, and the zone if the
# site has its own. No workflow destroys this stack.

# Written by the platform (gopivr/aws-platform).
data "aws_ssm_parameter" "platform_dns" {
  name = "/platform/dns"
}

locals {
  platform = jsondecode(data.aws_ssm_parameter.platform_dns.insecure_value)

  # A site on the main domain uses the main zone. Any other site gets a zone with
  # its own name servers, and the main zone points to it.
  own_zone = var.domain_name != local.platform.domain
  zone_id  = local.own_zone ? aws_route53_zone.main[0].zone_id : local.platform.zone_id
}

resource "aws_route53_zone" "main" {
  count = local.own_zone ? 1 : 0

  name = var.domain_name

  lifecycle {
    prevent_destroy = true

    precondition {
      condition     = endswith(var.domain_name, ".${local.platform.domain}")
      error_message = "DOMAIN_NAME must be ${local.platform.domain} or a name below it."
    }
  }
}

resource "aws_route53_record" "name_servers" {
  count = local.own_zone ? 1 : 0

  zone_id = local.platform.zone_id
  name    = var.domain_name
  type    = "NS"
  records = aws_route53_zone.main[0].name_servers
  ttl     = 300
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
  zone_id         = local.zone_id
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

  depends_on = [aws_route53_record.name_servers]
}
