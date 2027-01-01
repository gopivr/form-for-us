--liquibase formatted sql

--changeset marketplace:006-farm-open-status-and-security
ALTER TABLE farms
  ADD COLUMN IF NOT EXISTS is_open BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS opening_time VARCHAR(32) DEFAULT '08:00',
  ADD COLUMN IF NOT EXISTS closing_time VARCHAR(32) DEFAULT '17:00',
  ADD COLUMN IF NOT EXISTS security_available BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS security_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS security_details TEXT DEFAULT '';
