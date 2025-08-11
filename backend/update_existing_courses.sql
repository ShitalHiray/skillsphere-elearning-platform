-- Update existing courses with default duration
-- Run this script to fix the "Duration not set" issue

-- First, check if the column exists, if not add it
ALTER TABLE course ADD COLUMN IF NOT EXISTS duration_minutes INTEGER;

-- Update all existing courses with a default duration of 60 minutes
UPDATE course SET duration_minutes = 60 WHERE duration_minutes IS NULL;

-- Verify the update
SELECT id, title, duration_minutes FROM course;

-- Also update material_type for media_content if needed
ALTER TABLE media_content ADD COLUMN IF NOT EXISTS material_type VARCHAR(50);
UPDATE media_content SET material_type = 'document' WHERE material_type IS NULL; 