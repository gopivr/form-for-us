variable "project" {
  type    = string
  default = "fresveg"
}

variable "domain_name" {
  description = "Domain the site is served from, e.g. example.com or shop.example.com."
  type        = string
}
