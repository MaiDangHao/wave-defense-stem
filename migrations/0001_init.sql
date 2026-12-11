-- Cloudflare D1 Schema for Wave Defense: Thành Trì Tri Thức 3D

CREATE TABLE IF NOT EXISTS leaderboard (
  user_id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  best_wave INTEGER NOT NULL DEFAULT 0,
  quizzes_correct INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_score
  ON leaderboard (score DESC, stars DESC);

CREATE TABLE IF NOT EXISTS challenge_rooms (
  code TEXT PRIMARY KEY,
  host_name TEXT NOT NULL,
  map_id TEXT NOT NULL,
  mode TEXT NOT NULL,
  players_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
