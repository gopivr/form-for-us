--liquibase formatted sql

--changeset marketplace:005-farm-current-crop
ALTER TABLE farms
  ADD COLUMN IF NOT EXISTS current_crop VARCHAR(255) DEFAULT '',
  ADD COLUMN IF NOT EXISTS current_crop_date VARCHAR(32) DEFAULT '';
