-- Postgres schema for production (the demo runs on a JSON store, same shape).
CREATE TABLE users (
  id           TEXT PRIMARY KEY,
  name         TEXT UNIQUE NOT NULL,
  token        TEXT NOT NULL,
  coins        INTEGER NOT NULL DEFAULT 200,
  free_used    INTEGER NOT NULL DEFAULT 0,
  free_reset_at BIGINT NOT NULL,
  created_at   BIGINT NOT NULL
);

CREATE TABLE series (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  title      TEXT NOT NULL,
  genre      TEXT NOT NULL,
  description TEXT,
  c1         TEXT, c2 TEXT,
  created_at BIGINT NOT NULL
);

CREATE TABLE episodes (
  id         TEXT PRIMARY KEY,
  series_id  TEXT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  free       BOOLEAN NOT NULL DEFAULT false,
  price      INTEGER NOT NULL DEFAULT 0,
  duration   INTEGER NOT NULL DEFAULT 0,
  object_key TEXT,
  mime       TEXT,
  status     TEXT NOT NULL DEFAULT 'draft',
  plays      INTEGER NOT NULL DEFAULT 0,
  created_at BIGINT NOT NULL
);

CREATE TABLE unlocks (
  user_id    TEXT NOT NULL REFERENCES users(id),
  episode_id TEXT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  expires_at BIGINT NOT NULL DEFAULT 0,   -- 0 = permanent
  created_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, episode_id)
);

CREATE TABLE ledger (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  episode_id TEXT,
  coins      INTEGER NOT NULL,
  kind       TEXT NOT NULL,   -- coins | token | topup
  created_at BIGINT NOT NULL
);

CREATE INDEX episodes_series_idx ON episodes(series_id, status);
CREATE INDEX ledger_user_idx ON ledger(user_id, created_at);
