# The shared parts, written by the platform (gopivr/aws-platform).
data "aws_ssm_parameter" "platform" {
  name = "/platform/config"
}

data "aws_caller_identity" "current" {}

# The zone and the certificate live in their own stack, so that this one can be
# destroyed and built again.
data "terraform_remote_state" "dns" {
  backend = "s3"

  config = {
    bucket = "${var.project}-tfstate-${data.aws_caller_identity.current.account_id}"
    key    = "dns.tfstate"
    region = "us-east-1"
  }
}

locals {
  platform = jsondecode(data.aws_ssm_parameter.platform.insecure_value)
}

resource "aws_route53_record" "site" {
  for_each = toset(["A", "AAAA"])

  zone_id = data.terraform_remote_state.dns.outputs.zone_id
  name    = var.domain_name
  type    = each.key

  alias {
    name                   = aws_cloudfront_distribution.main.domain_name
    zone_id                = aws_cloudfront_distribution.main.hosted_zone_id
    evaluate_target_health = false
  }
}
