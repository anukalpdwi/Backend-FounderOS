-- Add fullContent column to content_queue table
ALTER TABLE content_queue
ADD COLUMN fullContent TEXT;

-- Add fullContent column to ceo_reports table
ALTER TABLE ceo_reports
ADD COLUMN fullContent TEXT;