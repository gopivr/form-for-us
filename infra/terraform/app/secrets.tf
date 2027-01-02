locals {
  # The platform creates the database, its login and this password.
  db_admin_password_arn = "arn:aws:ssm:us-east-1:${data.aws_caller_identity.current.account_id}:parameter/${var.project}/database-admin-password"

  # One password per database role (fresveg_<name>). The db-bootstrap container
  # creates the roles and applies these passwords.
  db_roles = toset(["authorization", "web"])

  secrets = merge(
    { for r in local.db_roles : "db/${r}" => random_password.secret[r].result },
    {
      "keycloak-admin" = random_password.secret["keycloak-admin"].result
      "jwt"            = random_password.secret["jwt"].result
      "origin"         = random_password.secret["origin"].result # proves that a request came through CloudFront
    },
  )
}

resource "random_password" "secret" {
  for_each = setunion(local.db_roles, ["keycloak-admin", "jwt", "origin"])

  length  = 40
  special = false
}

# Standard SSM parameters are free; Secrets Manager charges $0.40 per secret.
resource "aws_ssm_parameter" "secret" {
  for_each = nonsensitive(toset(keys(local.secrets)))

  name  = "/${var.project}/${each.key}"
  type  = "SecureString"
  value = local.secrets[each.key]
}
