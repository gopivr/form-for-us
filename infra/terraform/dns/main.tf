# The parts that survive every workflow: the certificate, and the zone if the
# site has its own. No workflow destroys this stack.

# Written by the platform (gopivr/aws-platform).
data "aws_ssm_parameter" "platform_dns" {
  name = "/platform/dns"

  lifecycle {
    postcondition {
      condition = anytrue([
        for d in keys(jsondecode(self.insecure_value).zones) : var.domain_name == d || endswith(var.domain_name, ".${d}")
      ])
      error_message = "The platform has no domain for ${var.domain_name}."
    }
  }
}

locals {
  platform_zones = jsondecode(data.aws_ssm_parameter.platform_dns.insecure_value).zones

  # The domain of the platform that this site belongs to. If one is below
  # another, the closest one, which has the longest name.
  matches        = [for d in keys(local.platform_zones) : d if var.domain_name == d || endswith(var.domain_name, ".${d}")]
  parent         = one([for d in local.matches : d if length(d) == max([for m in local.matches : length(m)]...)])
  parent_zone_id = local.platform_zones[local.parent].zone_id

  # A site on the domain itself uses the platform's zone. Any other site gets a
  # zone with its own name servers, and the platform's zone points to it.
  own_zone = var.domain_name != local.parent
  zone_id  = local.own_zone ? aws_route53_zone.main[0].zone_id : local.parent_zone_id
}

resource "aws_route53_zone" "main" {
  count = local.own_zone ? 1 : 0

  name = var.domain_name

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_route53_record" "name_servers" {
  count = local.own_zone ? 1 : 0

  zone_id = local.parent_zone_id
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
