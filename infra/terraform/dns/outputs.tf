output "name_servers" {
  value = aws_route53_zone.main.name_servers
}

output "zone_id" {
  value = aws_route53_zone.main.zone_id
}

# Only known once the certificate is validated.
output "certificate_arn" {
  value = aws_acm_certificate_validation.main.certificate_arn
}
