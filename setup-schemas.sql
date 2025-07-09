-- Setup separate database schemas for development and production
-- This allows the same database to hold separate data for each environment

-- Create development schema
CREATE SCHEMA IF NOT EXISTS development;

-- Create production schema  
CREATE SCHEMA IF NOT EXISTS production;

-- Set search path for current session to development by default
SET search_path TO development;

-- Grant permissions (adjust as needed)
GRANT ALL ON SCHEMA development TO postgres;
GRANT ALL ON SCHEMA production TO postgres;
GRANT ALL ON ALL TABLES IN SCHEMA development TO postgres;
GRANT ALL ON ALL TABLES IN SCHEMA production TO postgres;

-- Show current schemas
SELECT schema_name FROM information_schema.schemata WHERE schema_name IN ('development', 'production');