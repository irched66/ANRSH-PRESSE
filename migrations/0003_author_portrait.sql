-- Apply once after migrations/0002_editorial.sql on the separate ANRSH PRESSE D1 database.
ALTER TABLE articles ADD COLUMN author_photo_url TEXT;
