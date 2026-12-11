/**
 * Cloudflare Workers Backend for Wave Defense: Thành Trì Tri Thức 3D
 * Serves static SPA assets + Online D1 Leaderboard + 6-Char Challenge Rooms
 * + System Announcements + STEM Giftcodes + Admin CMS API.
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
  ADMIN_KEY?: string;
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

function isAdminAuthorized(request: Request, env: Env): boolean {
  const expected = (env.ADMIN_KEY || 'STEMADMIN2026').trim();
  const provided = (request.headers.get('x-admin-key') || '').trim();
  return provided.length > 0 && provided === expected;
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

    // 5. GET /api/announcement (Public banner)
    if (path === '/api/announcement' && request.method === 'GET') {
      try {
        const row = await env.DB.prepare(
          `SELECT id, title, message, created_at
           FROM announcements
           WHERE active = 1
           ORDER BY id DESC
           LIMIT 1`
        ).first<{ id: number; title: string; message: string; created_at: number }>();
        return json({
          announcement: row
            ? {
                id: row.id,
                title: row.title,
                message: row.message,
                createdAt: row.created_at,
              }
            : null,
        });
      } catch {
        return json({ announcement: null });
      }
    }

    // 6. POST /api/giftcodes/redeem
    if (path === '/api/giftcodes/redeem' && request.method === 'POST') {
      const body = (await request.json()) as { code?: string };
      const code = (body.code || '').trim().toUpperCase();
      if (!code) return json({ ok: false, error: 'Vui lòng nhập mã Giftcode.' }, 400);

      try {
        const row = await env.DB.prepare(
          `SELECT code, reward_stars, description, max_uses, used_count, active
           FROM giftcodes WHERE code = ?`
        )
          .bind(code)
          .first<{
            code: string;
            reward_stars: number;
            description: string;
            max_uses: number;
            used_count: number;
            active: number;
          }>();

        if (!row || row.active !== 1) {
          return json({ ok: false, error: 'Mã Giftcode không tồn tại hoặc đã hết hạn.' }, 404);
        }
        if (row.used_count >= row.max_uses) {
          return json({ ok: false, error: 'Mã Giftcode này đã hết lượt sử dụng.' }, 400);
        }

        await env.DB.prepare(
          'UPDATE giftcodes SET used_count = used_count + 1 WHERE code = ?'
        )
          .bind(code)
          .run();

        return json({
          ok: true,
          code: row.code,
          rewardStars: row.reward_stars,
          description: row.description,
        });
      } catch {
        return json({ ok: false, error: 'Hệ thống Giftcode đang bảo trì.' }, 500);
      }
    }

    // ================= ADMIN CMS API =================
    if (path.startsWith('/api/admin/')) {
      if (!isAdminAuthorized(request, env)) {
        return json({ error: 'Sai mã khóa Quản trị viên (Admin Key).' }, 401);
      }

      // GET /api/admin/overview
      if (path === '/api/admin/overview' && request.method === 'GET') {
        const lbRes = await env.DB.prepare(
          `SELECT user_id, username, display_name, score, stars, best_wave, quizzes_correct, updated_at
           FROM leaderboard ORDER BY score DESC LIMIT 50`
        ).all<{
          user_id: string;
          username: string;
          display_name: string;
          score: number;
          stars: number;
          best_wave: number;
          quizzes_correct: number;
          updated_at: number;
        }>();

        const roomsRes = await env.DB.prepare(
          `SELECT code, host_name, map_id, mode, players_json, created_at
           FROM challenge_rooms ORDER BY created_at DESC LIMIT 30`
        ).all<{
          code: string;
          host_name: string;
          map_id: string;
          mode: string;
          players_json: string;
          created_at: number;
        }>();

        let giftcodes: Array<{
          code: string;
          rewardStars: number;
          description: string;
          maxUses: number;
          usedCount: number;
          active: boolean;
        }> = [];
        try {
          const gcRes = await env.DB.prepare(
            `SELECT code, reward_stars, description, max_uses, used_count, active
             FROM giftcodes ORDER BY created_at DESC LIMIT 30`
          ).all<{
            code: string;
            reward_stars: number;
            description: string;
            max_uses: number;
            used_count: number;
            active: number;
          }>();
          giftcodes = gcRes.results.map((g) => ({
            code: g.code,
            rewardStars: g.reward_stars,
            description: g.description,
            maxUses: g.max_uses,
            usedCount: g.used_count,
            active: g.active === 1,
          }));
        } catch {
          giftcodes = [];
        }

        let announcement: { id: number; title: string; message: string; createdAt: number } | null =
          null;
        try {
          const ann = await env.DB.prepare(
            'SELECT id, title, message, created_at FROM announcements WHERE active = 1 ORDER BY id DESC LIMIT 1'
          ).first<{ id: number; title: string; message: string; created_at: number }>();
          if (ann) {
            announcement = {
              id: ann.id,
              title: ann.title,
              message: ann.message,
              createdAt: ann.created_at,
            };
          }
        } catch {
          announcement = null;
        }

        const lb = lbRes.results;
        const totalPlayers = lb.length;
        const avgScore =
          totalPlayers > 0
            ? Math.round(lb.reduce((s, r) => s + r.score, 0) / totalPlayers)
            : 0;
        const topScore = totalPlayers > 0 ? lb[0].score : 0;
        const totalQuizzes = lb.reduce((s, r) => s + r.quizzes_correct, 0);

        return json({
          stats: {
            totalPlayers,
            avgScore,
            topScore,
            totalQuizzes,
            activeRooms: roomsRes.results.length,
          },
          leaderboard: lb.map((r, i) => ({
            rank: i + 1,
            userId: r.user_id,
            username: r.username,
            displayName: r.display_name,
            score: r.score,
            stars: r.stars,
            bestWave: r.best_wave,
            quizzesCorrect: r.quizzes_correct,
            updatedAt: r.updated_at,
          })),
          rooms: roomsRes.results.map((rm) => ({
            code: rm.code,
            hostName: rm.host_name,
            mapId: rm.map_id,
            mode: rm.mode,
            playersCount: (JSON.parse(rm.players_json) as RoomPlayer[]).length,
            createdAt: rm.created_at,
          })),
          giftcodes,
          announcement,
        });
      }

      // DELETE /api/admin/leaderboard/:userId
      if (path.startsWith('/api/admin/leaderboard/') && request.method === 'DELETE') {
        const userId = decodeURIComponent(path.slice('/api/admin/leaderboard/'.length));
        await env.DB.prepare('DELETE FROM leaderboard WHERE user_id = ?')
          .bind(userId)
          .run();
        return json({ ok: true });
      }

      // DELETE /api/admin/rooms/:code
      if (path.startsWith('/api/admin/rooms/') && request.method === 'DELETE') {
        const code = decodeURIComponent(path.slice('/api/admin/rooms/'.length)).toUpperCase();
        await env.DB.prepare('DELETE FROM challenge_rooms WHERE code = ?')
          .bind(code)
          .run();
        return json({ ok: true });
      }

      // POST /api/admin/announcement
      if (path === '/api/admin/announcement' && request.method === 'POST') {
        const body = (await request.json()) as {
          title?: string;
          message?: string;
          clear?: boolean;
        };
        await env.DB.prepare('UPDATE announcements SET active = 0').run();
        if (!body.clear && body.title && body.message) {
          await env.DB.prepare(
            'INSERT INTO announcements (title, message, active, created_at) VALUES (?, ?, 1, ?)'
          )
            .bind(body.title.trim(), body.message.trim(), Date.now())
            .run();
        }
        return json({ ok: true });
      }

      // POST /api/admin/giftcodes
      if (path === '/api/admin/giftcodes' && request.method === 'POST') {
        const body = (await request.json()) as {
          code?: string;
          rewardStars?: number;
          description?: string;
          maxUses?: number;
        };
        const code = (body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        if (code.length < 3 || code.length > 20) {
          return json({ ok: false, error: 'Mã Giftcode cần 3–20 ký tự chữ/số.' }, 400);
        }
        const rewardStars = Math.max(1, Math.min(5, Math.round(body.rewardStars ?? 1)));
        const maxUses = Math.max(1, Math.round(body.maxUses ?? 200));
        const desc = (body.description || `Mã thưởng STEM (+${rewardStars}★)`).trim();

        await env.DB.prepare(
          `INSERT INTO giftcodes (code, reward_stars, description, max_uses, used_count, active, created_at)
           VALUES (?, ?, ?, ?, 0, 1, ?)
           ON CONFLICT(code) DO UPDATE SET
             reward_stars = excluded.reward_stars,
             description = excluded.description,
             max_uses = excluded.max_uses,
             active = 1`
        )
          .bind(code, rewardStars, desc, maxUses, Date.now())
          .run();

        return json({ ok: true, code });
      }

      return json({ error: 'Not found' }, 404);
    }

    // Static assets fallback
    return env.ASSETS.fetch(request);
  },
};
