-- 27 届照片墙：D1 表结构
-- 用法：npx wrangler d1 execute somewhere27 --local --file=./schema.sql
-- 线上：npx wrangler d1 execute somewhere27 --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS photos (
  id          TEXT PRIMARY KEY,
  object_key  TEXT NOT NULL,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS likes (
  photo_id   TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (photo_id, visitor_id)
);

CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_likes_photo_id ON likes (photo_id);