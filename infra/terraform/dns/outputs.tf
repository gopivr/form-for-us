output "zone_id" {
  value = local.zone_id
}

# Only known once the certificate is validated.
output "certificate_arn" {
  value = aws_acm_certificate_validation.main.certificate_arn
}
