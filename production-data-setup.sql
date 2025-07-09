-- Create production data environment
-- This ensures production data is completely separate from development

-- First, let's see what we have in production backup
SELECT 'Current production backup status:' as status;
SELECT COUNT(*) as items_backed_up FROM items_production_backup;

-- Now let's prepare the production environment
-- We'll create a special marker to identify production data
ALTER TABLE items ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';
ALTER TABLE users ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';
ALTER TABLE saved_items ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';
ALTER TABLE purchase_history ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS environment VARCHAR(20) DEFAULT 'development';

-- Mark existing data as production (since this is your current deployment data)
UPDATE items SET environment = 'production' WHERE environment = 'development';
UPDATE users SET environment = 'production' WHERE environment = 'development';
UPDATE conversations SET environment = 'production' WHERE environment = 'development';
UPDATE messages SET environment = 'production' WHERE environment = 'development';
UPDATE community_posts SET environment = 'production' WHERE environment = 'development';
UPDATE saved_items SET environment = 'production' WHERE environment = 'development';
UPDATE purchase_history SET environment = 'production' WHERE environment = 'development';
UPDATE reviews SET environment = 'production' WHERE environment = 'development';

-- Show the result
SELECT 'Production environment setup complete:' as status;
SELECT COUNT(*) as production_items FROM items WHERE environment = 'production';
SELECT COUNT(*) as production_users FROM users WHERE environment = 'production';