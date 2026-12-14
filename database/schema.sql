-- Starter schema only. Apply after creating a Cloudflare D1 database.
CREATE TABLE IF NOT EXISTS dramas (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  cover_url TEXT,
  description TEXT,
  source TEXT NOT NULL DEFAULT 'unknown',
  category TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  raw_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS episodes (
  id TEXT PRIMARY KEY,
  drama_id TEXT NOT NULL,
  episode_number INTEGER NOT NULL,
  title TEXT,
  playback_url TEXT,
  raw_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (drama_id) REFERENCES dramas(id) ON DELETE CASCADE,
  UNIQUE (drama_id, episode_number)
);

CREATE INDEX IF NOT EXISTS idx_dramas_source ON dramas(source);
CREATE INDEX IF NOT EXISTS idx_dramas_category ON dramas(category);
CREATE INDEX IF NOT EXISTS idx_episodes_drama ON episodes(drama_id, episode_number);
