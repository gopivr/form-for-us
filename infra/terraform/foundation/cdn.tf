resource "aws_s3_bucket" "ui" {
  bucket        = "${var.project}-ui-${data.aws_caller_identity.current.account_id}"
  force_destroy = true # holds only the built UI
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

# Tells the API who is calling. Anything the visitor sends in this header is replaced.
resource "aws_cloudfront_function" "api" {
  name    = "${var.project}-api"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("${path.module}/api-viewer.js")
}

data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

data "aws_cloudfront_cache_policy" "disabled" {
  name = "Managed-CachingDisabled"
}

# API Gateway only answers to its own host name.
data "aws_cloudfront_origin_request_policy" "all_viewer_except_host" {
  name = "Managed-AllViewerExceptHostHeader"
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
    for_each = var.running ? [1] : []
    content {
      origin_id   = "api"
      domain_name = trimprefix(aws_apigatewayv2_api.main.api_endpoint, "https://")

      custom_header {
        name  = "X-Origin-Secret"
        value = random_password.secret["origin"].result
      }

      custom_origin_config {
        http_port                = 80
        https_port               = 443
        origin_protocol_policy   = "https-only"
        origin_ssl_protocols     = ["TLSv1.2"]
        origin_read_timeout      = 35 # API Gateway answers within 30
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
    for_each = var.running ? [1] : []
    content {
      path_pattern             = "/api/*"
      target_origin_id         = "api"
      viewer_protocol_policy   = "https-only"
      allowed_methods          = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
      cached_methods           = ["GET", "HEAD"]
      compress                 = true
      cache_policy_id          = data.aws_cloudfront_cache_policy.disabled.id
      origin_request_policy_id = data.aws_cloudfront_origin_request_policy.all_viewer_except_host.id

      function_association {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.api.arn
      }
    }
  }

  viewer_certificate {
    acm_certificate_arn      = data.terraform_remote_state.dns.outputs.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
}
