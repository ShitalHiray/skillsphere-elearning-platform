-- Database Migration Script for Quiz Timezone Fix
-- This script ensures quiz start_time and end_time columns are stored as TIMESTAMP WITHOUT TIME ZONE

-- Check current column types
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'quiz' AND column_name IN ('start_time', 'end_time');

-- If columns exist with wrong type, alter them
-- Note: This will only work if the columns don't have data or if you're okay with data loss
-- For production, you might want to create new columns and migrate data

-- Example of how to alter columns (uncomment if needed):
-- ALTER TABLE quiz ALTER COLUMN start_time TYPE TIMESTAMP WITHOUT TIME ZONE;
-- ALTER TABLE quiz ALTER COLUMN end_time TYPE TIMESTAMP WITHOUT TIME ZONE;

-- Set session timezone to UTC to ensure consistent behavior
SET timezone = 'UTC';

-- Show current session timezone
SHOW timezone;

-- Show current database timezone
SELECT current_setting('timezone');
