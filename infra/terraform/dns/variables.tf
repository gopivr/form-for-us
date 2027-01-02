variable "project" {
  type    = string
  default = "farmforus"
}

variable "domain_name" {
  description = "Domain the site is served from: a domain of the platform or a name below one."
  type        = string
}
