-- Create a backup of current production data
-- This will preserve existing items when we switch to environment separation

-- First, let's create backup tables for production data
CREATE TABLE IF NOT EXISTS items_production_backup AS SELECT * FROM items;
CREATE TABLE IF NOT EXISTS users_production_backup AS SELECT * FROM users;
CREATE TABLE IF NOT EXISTS conversations_production_backup AS SELECT * FROM conversations;
CREATE TABLE IF NOT EXISTS messages_production_backup AS SELECT * FROM messages;
CREATE TABLE IF NOT EXISTS community_posts_production_backup AS SELECT * FROM community_posts;
CREATE TABLE IF NOT EXISTS saved_items_production_backup AS SELECT * FROM saved_items;
CREATE TABLE IF NOT EXISTS purchase_history_production_backup AS SELECT * FROM purchase_history;
CREATE TABLE IF NOT EXISTS reviews_production_backup AS SELECT * FROM reviews;

-- Show what we backed up
SELECT COUNT(*) as items_backed_up FROM items_production_backup;
SELECT COUNT(*) as users_backed_up FROM users_production_backup;