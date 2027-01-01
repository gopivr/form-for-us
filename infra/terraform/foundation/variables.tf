variable "project" {
  description = "Prefix for resource names. The deploy role only manages IAM roles with this prefix."
  type        = string
  default     = "fresveg"
}

variable "domain_name" {
  description = "Domain the site is served from, e.g. example.com or shop.example.com."
  type        = string
}

variable "running" {
  description = "false removes everything billed by the hour. The network, database, images and UI files stay."
  type        = bool
  default     = true
}

variable "alert_email" {
  description = "Receives budget alerts. Empty means no budget is created."
  type        = string
  default     = ""
}

variable "monthly_budget_usd" {
  type    = number
  default = 30
}

variable "db_backup_days" {
  description = "Days of automated backups. AWS free plan accounts may only allow 1."
  type        = number
  default     = 7
}

variable "delete_database" {
  description = "Switches deletion protection off. Only the Destroy everything workflow sets this."
  type        = bool
  default     = false
}

variable "db_final_snapshot" {
  description = "Name of the copy made when the database is deleted. Empty means no copy."
  type        = string
  default     = "fresveg-final"
}
