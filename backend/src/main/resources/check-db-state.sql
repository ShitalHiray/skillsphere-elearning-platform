-- Check Database State for Timezone Issues
-- Run this script to understand how times are currently stored

-- 1. Check current database timezone
SELECT current_setting('timezone') as current_timezone;

-- 2. Check current session timezone
SHOW timezone;

-- 3. Check quiz table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default,
    character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'quiz' 
ORDER BY ordinal_position;

-- 4. Check existing quiz data with times
SELECT 
    id,
    title,
    start_time,
    end_time,
    CASE 
        WHEN start_time IS NOT NULL THEN 
            'Start: ' || start_time::text || ' (Type: ' || pg_typeof(start_time)::text || ')'
        ELSE 'No start time'
    END as start_time_info,
    CASE 
        WHEN end_time IS NOT NULL THEN 
            'End: ' || end_time::text || ' (Type: ' || pg_typeof(end_time)::text || ')'
        ELSE 'No end time'
    END as end_time_info
FROM quiz 
WHERE start_time IS NOT NULL OR end_time IS NOT NULL
ORDER BY id;

-- 5. Check if there are any timezone-aware columns
SELECT 
    schemaname,
    tablename,
    attname,
    format_type(atttypid, atttypmod) as data_type
FROM pg_attribute a
JOIN pg_class c ON a.attrelid = c.oid
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE n.nspname = 'public' 
    AND c.relname = 'quiz'
    AND a.attname IN ('start_time', 'end_time')
    AND NOT a.attisdropped;

-- 6. Test timezone conversion
SELECT 
    'Current UTC time' as description,
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC' as utc_time,
    'Current local time' as description2,
    CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata' as local_time;
