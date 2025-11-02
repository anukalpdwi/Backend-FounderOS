-- Add fullcontent column to content_queue table
ALTER TABLE content_queue
ADD COLUMN fullcontent TEXT;

-- Add fullcontent column to ceo_reports table
ALTER TABLE ceo_reports
ADD COLUMN fullcontent TEXT;