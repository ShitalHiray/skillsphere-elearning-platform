-- Database Migration Script for Course Duration and Material Type
-- Run this script to add the new columns to existing tables

-- Add duration_minutes column to course table
ALTER TABLE course ADD COLUMN IF NOT EXISTS duration_minutes INTEGER;

-- Add material_type column to media_content table
ALTER TABLE media_content ADD COLUMN IF NOT EXISTS material_type VARCHAR(50);

-- Update existing courses with default duration (60 minutes)
UPDATE course SET duration_minutes = 60 WHERE duration_minutes IS NULL;

-- Update existing media content with default material type
UPDATE media_content SET material_type = 'document' WHERE material_type IS NULL;

-- Add comments for documentation
COMMENT ON COLUMN course.duration_minutes IS 'Duration of the course in minutes';
COMMENT ON COLUMN media_content.material_type IS 'Type of learning material (document, pdf, video, excel, apk, zip)'; 