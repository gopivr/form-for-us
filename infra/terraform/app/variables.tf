variable "project" {
  description = "Name of this app on the platform, and prefix for resource names."
  type        = string
  default     = "farmforus"
}

variable "domain_name" {
  description = "Domain the site is served from: a domain of the platform or a name below one."
  type        = string
}

variable "redirect_domains" {
  description = "Other domains that lead to the site, separated by commas. Each must be a domain of the platform or a name below one."
  type        = string
  default     = ""
}

variable "running" {
  description = "false takes the API offline. Images, UI files and data stay."
  type        = bool
  default     = true
}
