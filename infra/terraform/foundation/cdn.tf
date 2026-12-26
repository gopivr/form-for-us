resource "aws_s3_bucket" "ui" {
  bucket = "${var.project}-ui-${data.aws_caller_identity.current.account_id}"
}

resource "aws_s3_bucket_public_access_block" "ui" {
  bucket = aws_s3_bucket.ui.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_policy" "ui" {
  bucket = aws_s3_bucket.ui.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "cloudfront.amazonaws.com" }
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.ui.arn}/*"
      Condition = { StringEquals = { "AWS:SourceArn" = aws_cloudfront_distribution.main.arn } }
    }]
  })

  depends_on = [aws_s3_bucket_public_access_block.ui]
}

resource "aws_cloudfront_origin_access_control" "ui" {
  name                              = "${var.project}-ui"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Page addresses such as /marketplace are routes inside the React app, not files.
# /api only gets here while the environment is off and has no API origin.
resource "aws_cloudfront_function" "ui" {
  name    = "${var.project}-ui"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("${path.module}/ui-router.js")
}

resource "aws_cloudfront_vpc_origin" "api" {
  count = var.running ? 1 : 0

  vpc_origin_endpoint_config {
    name                   = "${var.project}-api"
    arn                    = aws_lb.main[0].arn
    http_port              = 80
    https_port             = 443
    origin_protocol_policy = "http-only"

    origin_ssl_protocols {
      items    = ["TLSv1.2"]
      quantity = 1
    }
  }

  # When turning off, the distribution must stop using this origin before it is
  # deleted. Everything it depends on (load balancer, listener, target groups)
  # needs the same setting, or Terraform reports a dependency cycle.
  lifecycle {
    create_before_destroy = true
  }

  depends_on = [aws_lb_listener.http, aws_internet_gateway.main]
}

data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

data "aws_cloudfront_cache_policy" "disabled" {
  name = "Managed-CachingDisabled"
}

data "aws_cloudfront_origin_request_policy" "all_viewer" {
  name = "Managed-AllViewer"
}

data "aws_cloudfront_response_headers_policy" "security" {
  name = "Managed-SecurityHeadersPolicy"
}

resource "aws_cloudfront_distribution" "main" {
  enabled             = true
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  comment             = var.domain_name
  aliases             = [var.domain_name]
  default_root_object = "index.html"
  price_class         = "PriceClass_All" # includes the edge locations in Africa

  origin {
    origin_id                = "ui"
    domain_name              = aws_s3_bucket.ui.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.ui.id
  }

  dynamic "origin" {
    for_each = aws_cloudfront_vpc_origin.api
    content {
      origin_id   = "api"
      domain_name = aws_lb.main[0].dns_name

      vpc_origin_config {
        vpc_origin_id            = origin.value.id
        origin_read_timeout      = 60
        origin_keepalive_timeout = 30
      }
    }
  }

  default_cache_behavior {
    target_origin_id           = "ui"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = data.aws_cloudfront_response_headers_policy.security.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.ui.arn
    }
  }

  dynamic "ordered_cache_behavior" {
    for_each = aws_cloudfront_vpc_origin.api
    content {
      path_pattern             = "/api/*"
      target_origin_id         = "api"
      viewer_protocol_policy   = "https-only"
      allowed_methods          = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
      cached_methods           = ["GET", "HEAD"]
      compress                 = true
      cache_policy_id          = data.aws_cloudfront_cache_policy.disabled.id
      origin_request_policy_id = data.aws_cloudfront_origin_request_policy.all_viewer.id
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.main.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
}
