locals {
  images = toset(["db-bootstrap", "keycloak", "marketplace-service", "api-gateway"])
}

# Kept while the environment is off, so a rebuild does not have to rebuild images.
resource "aws_ecr_repository" "main" {
  for_each = local.images

  name         = "${var.project}/${each.key}"
  force_delete = true # images can be built again
}

resource "aws_ecr_lifecycle_policy" "main" {
  for_each = local.images

  repository = aws_ecr_repository.main[each.key].name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep the last 3 images"
      selection    = { tagStatus = "any", countType = "imageCountMoreThan", countNumber = 3 }
      action       = { type = "expire" }
    }]
  })
}
