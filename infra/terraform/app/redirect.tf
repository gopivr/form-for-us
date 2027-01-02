# Other domains that lead to the site. Visitors are sent to the same page on the
# main domain, so that logins, payments and search engines only see one address.
data "aws_ssm_parameter" "platform_dns" {
  name = "/platform/dns"
}

locals {
  redirect_domains = setsubtract(
    toset(compact([for d in split(",", var.redirect_domains) : lower(trimspace(d))])),
    [var.domain_name],
  )
  platform_zones = { for d, zone in jsondecode(data.aws_ssm_parameter.platform_dns.insecure_value).zones : d => zone.zone_id }

  # All zones that exist. Each domain uses the closest one: itself or above it.
  zones = merge(local.platform_zones, { (var.domain_name) = data.terraform_remote_state.dns.outputs.zone_id })
  redirect_matches = {
    for domain in local.redirect_domains :
    domain => [for z in keys(local.zones) : z if domain == z || endswith(domain, ".${z}")]
  }
  redirect_zone_ids = {
    for domain, matches in local.redirect_matches :
    domain => one([for z in matches : local.zones[z] if length(z) == max(0, [for m in matches : length(m)]...)])
  }
}

resource "aws_acm_certificate" "redirect" {
  for_each = local.redirect_domains

  domain_name       = each.key
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true

    precondition {
      condition     = length(local.redirect_matches[each.key]) > 0
      error_message = "The platform has no domain for ${each.key}."
    }
  }
}

resource "aws_route53_record" "redirect_certificate" {
  for_each = local.redirect_domains

  zone_id         = local.redirect_zone_ids[each.key]
  name            = one(aws_acm_certificate.redirect[each.key].domain_validation_options).resource_record_name
  type            = one(aws_acm_certificate.redirect[each.key].domain_validation_options).resource_record_type
  records         = [one(aws_acm_certificate.redirect[each.key].domain_validation_options).resource_record_value]
  ttl             = 300
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "redirect" {
  for_each = local.redirect_domains

  certificate_arn         = aws_acm_certificate.redirect[each.key].arn
  validation_record_fqdns = [aws_route53_record.redirect_certificate[each.key].fqdn]

  timeouts {
    create = "30m"
  }
}

resource "aws_cloudfront_function" "redirect" {
  count = length(local.redirect_domains) > 0 ? 1 : 0

  name    = "${var.project}-redirect"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = replace(file("${path.module}/redirect.js"), "MAIN_DOMAIN", var.domain_name)
}

resource "aws_cloudfront_distribution" "redirect" {
  for_each = local.redirect_domains

  enabled         = true
  is_ipv6_enabled = true
  http_version    = "http2and3"
  comment         = "${each.key} to ${var.domain_name}"
  aliases         = [each.key]
  price_class     = "PriceClass_All"

  # Required by CloudFront, but never used: the function answers every request.
  origin {
    origin_id                = "unused"
    domain_name              = aws_s3_bucket.ui.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.ui.id
  }

  default_cache_behavior {
    target_origin_id       = "unused"
    viewer_protocol_policy = "allow-all"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = data.aws_cloudfront_cache_policy.optimized.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.redirect[0].arn
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.redirect[each.key].certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
}

resource "aws_route53_record" "redirect" {
  for_each = { for pair in setproduct(local.redirect_domains, ["A", "AAAA"]) : "${pair[0]} ${pair[1]}" => pair }

  zone_id = local.redirect_zone_ids[each.value[0]]
  name    = each.value[0]
  type    = each.value[1]

  alias {
    name                   = aws_cloudfront_distribution.redirect[each.value[0]].domain_name
    zone_id                = aws_cloudfront_distribution.redirect[each.value[0]].hosted_zone_id
    evaluate_target_health = false
  }
}
