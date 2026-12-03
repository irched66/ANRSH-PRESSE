-- D1-backed image storage for ANRSH PRESSE. No R2 bucket or paid storage binding required.
-- Apply once after 0003_author_portrait.sql on the separate anrsh_presse database.
CREATE TABLE IF NOT EXISTS media_files (
  media_key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/jpeg','image/png','image/webp')),
  data BLOB NOT NULL,
  owner_type TEXT NOT NULL CHECK (owner_type IN ('article','author','cover')),
  owner_id INTEGER,
  alt_text TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_media_owner ON media_files(owner_type, owner_id);
