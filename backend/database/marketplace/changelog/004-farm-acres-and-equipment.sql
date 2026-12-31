--liquibase formatted sql

--changeset marketplace:004-farm-acres-and-equipment
ALTER TABLE farms
  ADD COLUMN IF NOT EXISTS acres VARCHAR(64) DEFAULT '',
  ADD COLUMN IF NOT EXISTS provides_equipment BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS equipment JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS equipment_notes TEXT DEFAULT '';
