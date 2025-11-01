ALTER TABLE content_queue
ADD COLUMN "contentStyle" TEXT,
ADD COLUMN tone TEXT,
ADD COLUMN "imageStyle" TEXT,
ADD COLUMN "colorScheme" TEXT,
ADD COLUMN "hashtagOption" TEXT,
ADD COLUMN "emojiOption" TEXT,
ADD COLUMN "callToAction" TEXT,
ADD COLUMN audience TEXT,
ADD COLUMN "characterCount" INTEGER,
ADD COLUMN "wordCount" INTEGER,
ADD COLUMN platforms TEXT[];