/**
 * Cloudflare Workers Backend for Wave Defense: Thành Trì Tri Thức 3D
 * Serves static SPA assets + Online D1 Leaderboard + 6-Char Challenge Rooms.
 */

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  DB: D1Database;
  ASSETS: AssetsFetcher;
}

interface RoomPlayer {
  displayName: string;
  score: number;
  waveReached: number;
  updatedAt: number;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // 1. GET /api/leaderboard
    if (path === '/api/leaderboard' && request.method === 'GET') {
      const { results } = await env.DB.prepare(
        `SELECT user_id, username, display_name, score, stars, best_wave, quizzes_correct
         FROM leaderboard
         ORDER BY score DESC, stars DESC
         LIMIT 50`
      ).all<{
        user_id: string;
        username: string;
        display_name: string;
        score: number;
        stars: number;
        best_wave: number;
        quizzes_correct: number;
      }>();

      const entries = results.map((r, i) => ({
        rank: i + 1,
        userId: r.user_id,
        username: r.username,
        displayName: r.display_name,
        score: r.score,
        stars: r.stars,
        bestWave: r.best_wave,
        quizzesCorrect: r.quizzes_correct,
      }));
      return json({ entries });
    }

    // 2. POST /api/scores
    if (path === '/api/scores' && request.method === 'POST') {
      const body = (await request.json()) as {
        userId: string;
        username: string;
        displayName: string;
        score: number;
        stars: number;
        waveReached: number;
        quizzesCorrect: number;
        roomCode?: string | null;
      };

      const now = Date.now();
      await env.DB.prepare(
        `INSERT INTO leaderboard (user_id, username, display_name, score, stars, best_wave, quizzes_correct, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           username = excluded.username,
           display_name = excluded.display_name,
           score = MAX(leaderboard.score, excluded.score),
           stars = MAX(leaderboard.stars, excluded.stars),
           best_wave = MAX(leaderboard.best_wave, excluded.best_wave),
           quizzes_correct = MAX(leaderboard.quizzes_correct, excluded.quizzes_correct),
           updated_at = excluded.updated_at`
      )
        .bind(
          body.userId,
          body.username,
          body.displayName,
          Math.max(0, Math.round(body.score)),
          Math.max(0, Math.round(body.stars)),
          Math.max(0, Math.round(body.waveReached)),
          Math.max(0, Math.round(body.quizzesCorrect)),
          now
        )
        .run();

      // Update challenge room score if provided
      if (body.roomCode) {
        const room = await env.DB.prepare(
          'SELECT players_json FROM challenge_rooms WHERE code = ?'
        )
          .bind(body.roomCode.toUpperCase())
          .first<{ players_json: string }>();

        if (room) {
          const players = JSON.parse(room.players_json) as RoomPlayer[];
          const idx = players.findIndex((p) => p.displayName === body.displayName);
          if (idx >= 0) {
            players[idx] = {
              displayName: body.displayName,
              score: Math.max(players[idx].score, body.score),
              waveReached: Math.max(players[idx].waveReached, body.waveReached),
              updatedAt: now,
            };
          } else {
            players.push({
              displayName: body.displayName,
              score: body.score,
              waveReached: body.waveReached,
              updatedAt: now,
            });
          }
          players.sort((a, b) => b.score - a.score);
          await env.DB.prepare(
            'UPDATE challenge_rooms SET players_json = ? WHERE code = ?'
          )
            .bind(JSON.stringify(players), body.roomCode.toUpperCase())
            .run();
        }
      }

      return json({ ok: true });
    }

    // 3. POST /api/rooms
    if (path === '/api/rooms' && request.method === 'POST') {
      const body = (await request.json()) as {
        hostName: string;
        mapId: string;
        mode: string;
      };
      const code = generateCode();
      const now = Date.now();
      const players: RoomPlayer[] = [
        { displayName: body.hostName, score: 0, waveReached: 0, updatedAt: now },
      ];
      await env.DB.prepare(
        `INSERT INTO challenge_rooms (code, host_name, map_id, mode, players_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
        .bind(code, body.hostName, body.mapId, body.mode, JSON.stringify(players), now)
        .run();

      return json({
        room: {
          code,
          hostName: body.hostName,
          mapId: body.mapId,
          mode: body.mode,
          players,
        },
      });
    }

    // 4. GET /api/rooms/:code
    if (path.startsWith('/api/rooms/') && request.method === 'GET') {
      const code = path.slice('/api/rooms/'.length).toUpperCase();
      const row = await env.DB.prepare(
        'SELECT code, host_name, map_id, mode, players_json FROM challenge_rooms WHERE code = ?'
      )
        .bind(code)
        .first<{
          code: string;
          host_name: string;
          map_id: string;
          mode: string;
          players_json: string;
        }>();

      if (!row) return json({ error: 'Room not found' }, 404);
      const players = JSON.parse(row.players_json) as RoomPlayer[];
      const joinName = url.searchParams.get('join');
      if (joinName && !players.some((p) => p.displayName === joinName)) {
        players.push({
          displayName: joinName,
          score: 0,
          waveReached: 0,
          updatedAt: Date.now(),
        });
        await env.DB.prepare(
          'UPDATE challenge_rooms SET players_json = ? WHERE code = ?'
        )
          .bind(JSON.stringify(players), code)
          .run();
      }
      return json({
        room: {
          code: row.code,
          hostName: row.host_name,
          mapId: row.map_id,
          mode: row.mode,
          players,
        },
      });
    }

    // Static assets fallback
    return env.ASSETS.fetch(request);
  },
};
