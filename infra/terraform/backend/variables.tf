variable "project" {
  type    = string
  default = "fresveg"
}

variable "state_bucket" {
  description = "Bucket that holds the foundation state."
  type        = string
}

variable "image_tag" {
  description = "Tag of the images to run. The pipeline uses a hash of the source files."
  type        = string
}

variable "use_spot" {
  description = "Fargate Spot costs up to 70% less, but AWS can restart the task with two minutes' notice."
  type        = bool
  default     = true
}

variable "paystack_public_key" {
  type    = string
  default = ""
}

variable "paystack_secret_key" {
  type      = string
  default   = ""
  sensitive = true
}

variable "notify_webhook_url" {
  description = "Receives email and SMS verification codes to deliver. Without it, password reset is unavailable."
  type        = string
  default     = ""
  sensitive   = true
}
