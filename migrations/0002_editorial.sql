-- Apply once to the separate ANRSH PRESSE D1 database only.
PRAGMA foreign_keys=ON;
ALTER TABLE articles ADD COLUMN contributor_name TEXT;
ALTER TABLE articles ADD COLUMN contributor_email TEXT;
ALTER TABLE articles ADD COLUMN contributor_office TEXT;
CREATE TABLE IF NOT EXISTS editor_sessions(id INTEGER PRIMARY KEY AUTOINCREMENT,editor_id INTEGER NOT NULL REFERENCES editors(id) ON DELETE CASCADE,token_hash TEXT NOT NULL UNIQUE,csrf_token TEXT NOT NULL,expires_at TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT(datetime('now')));
CREATE INDEX IF NOT EXISTS idx_editor_sessions_expiry ON editor_sessions(expires_at);
CREATE TABLE IF NOT EXISTS magazine_covers(id INTEGER PRIMARY KEY AUTOINCREMENT,office TEXT NOT NULL,wilaya TEXT NOT NULL,image_url TEXT,headlines_json TEXT NOT NULL DEFAULT '[]',week_start TEXT NOT NULL,approved_by TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT(datetime('now')));
CREATE INDEX IF NOT EXISTS idx_articles_status_date ON articles(status,created_at DESC);
CREATE TABLE IF NOT EXISTS editor_login_attempts(ip_hash TEXT PRIMARY KEY,attempts INTEGER NOT NULL DEFAULT 0,window_started_at TEXT NOT NULL,locked_until TEXT);
