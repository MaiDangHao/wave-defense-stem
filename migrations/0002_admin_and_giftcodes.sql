-- Migration 0002: Admin CMS Announcements & STEM Giftcodes

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS giftcodes (
  code TEXT PRIMARY KEY,
  reward_stars INTEGER NOT NULL DEFAULT 1,
  description TEXT NOT NULL,
  max_uses INTEGER NOT NULL DEFAULT 500,
  used_count INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO giftcodes (code, reward_stars, description, max_uses, used_count, active, created_at)
VALUES
  ('STEM2026', 2, 'Quà chào mừng Chỉ huy Thành Trì Tri Thức (+2★ Công nghệ)', 1000, 0, 1, 1733800000000),
  ('TCYTO', 1, 'Tiếp viện từ Đại Tướng T-Cyto (+1★ Công nghệ)', 1000, 0, 1, 1733800000000);
