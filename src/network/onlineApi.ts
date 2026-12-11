import type { MapId } from '../data/map';
import type { GameMode } from '../game/types';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  username: string;
  score: number;
  stars: number;
  bestWave: number;
  quizzesCorrect: number;
  isBot?: boolean;
}

export interface OnlineRoomPlayer {
  displayName: string;
  score: number;
  waveReached: number;
  updatedAt: number;
}

export interface OnlineRoomInfo {
  code: string;
  hostName: string;
  mapId: MapId;
  mode: GameMode;
  players: OnlineRoomPlayer[];
  isOnlineServer: boolean;
}

export interface RankTier {
  name: string;
  color: string;
  badgeBg: string;
  minScore: number;
}

export const RANK_TIERS: RankTier[] = [
  { name: 'Tập Sự', color: '#cbd5e1', badgeBg: 'rgba(148,163,184,0.2)', minScore: 0 },
  { name: 'Học Giả', color: '#86efac', badgeBg: 'rgba(34,197,94,0.2)', minScore: 1000 },
  { name: 'Chiến Lược Gia', color: '#7dd3fc', badgeBg: 'rgba(14,165,233,0.2)', minScore: 1800 },
  { name: 'Giáo Sư STEM', color: '#e9d5ff', badgeBg: 'rgba(168,85,247,0.24)', minScore: 2800 },
  { name: 'Huyền Thoại', color: '#fde047', badgeBg: 'rgba(234,179,8,0.26)', minScore: 4000 },
];

export function getRankTier(score: number): RankTier {
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (score >= RANK_TIERS[i].minScore) return RANK_TIERS[i];
  }
  return RANK_TIERS[0];
}

const LOCAL_LB_KEY = 'wave_defense_leaderboard_v1';
const LOCAL_ROOMS_KEY = 'wave_defense_rooms_v1';

const SEED_CHAMPIONS: Omit<LeaderboardEntry, 'rank'>[] = [
  {
    userId: 'bot_1',
    displayName: 'GS. Pasteur Oxy',
    username: 'pasteur_oxy',
    score: 4320,
    stars: 9,
    bestWave: 14,
    quizzesCorrect: 12,
    isBot: true,
  },
  {
    userId: 'bot_2',
    displayName: 'Thủ Khoa Sinh-Toán',
    username: 'stem_master',
    score: 3480,
    stars: 8,
    bestWave: 11,
    quizzesCorrect: 9,
    isBot: true,
  },
  {
    userId: 'bot_3',
    displayName: 'Tư Lệnh T-Cyto',
    username: 't_cyto_pro',
    score: 2650,
    stars: 6,
    bestWave: 9,
    quizzesCorrect: 7,
    isBot: true,
  },
  {
    userId: 'bot_4',
    displayName: 'Kỹ Sư Parabol',
    username: 'parabol_bcell',
    score: 1920,
    stars: 5,
    bestWave: 7,
    quizzesCorrect: 5,
    isBot: true,
  },
  {
    userId: 'bot_5',
    displayName: 'Tân Binh Miễn Dịch',
    username: 'macro_rookie',
    score: 1180,
    stars: 3,
    bestWave: 5,
    quizzesCorrect: 3,
    isBot: true,
  },
];

function loadLocalEntries(): Omit<LeaderboardEntry, 'rank'>[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_LB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Omit<LeaderboardEntry, 'rank'>[]) : [];
  } catch {
    return [];
  }
}

function saveLocalEntries(entries: Omit<LeaderboardEntry, 'rank'>[]): void {
  try {
    window.localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export async function fetchLeaderboard(): Promise<{
  entries: LeaderboardEntry[];
  source: 'online' | 'local';
}> {
  try {
    const res = await fetch('/api/leaderboard', {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as { entries?: LeaderboardEntry[] };
        if (Array.isArray(data.entries)) {
          return { entries: data.entries, source: 'online' };
        }
      }
    }
  } catch {
    // Fallback to local leaderboard seamlessly
  }

  const mergedMap = new Map<string, Omit<LeaderboardEntry, 'rank'>>();
  for (const bot of SEED_CHAMPIONS) {
    mergedMap.set(bot.userId, bot);
  }
  for (const local of loadLocalEntries()) {
    mergedMap.set(local.userId, local);
  }

  const sorted = Array.from(mergedMap.values())
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  return { entries: sorted, source: 'local' };
}

export async function submitMatchScore(payload: {
  userId: string;
  username: string;
  displayName: string;
  score: number;
  stars: number;
  waveReached: number;
  quizzesCorrect: number;
  roomCode?: string | null;
}): Promise<void> {
  // Always save locally so offline mode updates immediately
  const locals = loadLocalEntries();
  const idx = locals.findIndex((e) => e.userId === payload.userId);
  if (idx >= 0) {
    const prev = locals[idx];
    locals[idx] = {
      ...prev,
      displayName: payload.displayName,
      username: payload.username,
      score: Math.max(prev.score, payload.score),
      stars: Math.max(prev.stars, payload.stars),
      bestWave: Math.max(prev.bestWave, payload.waveReached),
      quizzesCorrect: Math.max(prev.quizzesCorrect, payload.quizzesCorrect),
    };
  } else {
    locals.push({
      userId: payload.userId,
      displayName: payload.displayName,
      username: payload.username,
      score: payload.score,
      stars: payload.stars,
      bestWave: payload.waveReached,
      quizzesCorrect: payload.quizzesCorrect,
    });
  }
  saveLocalEntries(locals);

  // Update local room score if in room
  if (payload.roomCode) {
    updateLocalRoomScore(payload.roomCode, {
      displayName: payload.displayName,
      score: payload.score,
      waveReached: payload.waveReached,
      updatedAt: Date.now(),
    });
  }

  // Push to Cloudflare Worker D1 if deployed online
  try {
    await fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Offline fallback already saved
  }
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function loadLocalRooms(): Record<string, OnlineRoomInfo> {
  try {
    const raw = window.localStorage.getItem(LOCAL_ROOMS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, OnlineRoomInfo>) : {};
  } catch {
    return {};
  }
}

function saveLocalRooms(rooms: Record<string, OnlineRoomInfo>): void {
  try {
    window.localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(rooms));
  } catch {
    // ignore
  }
}

function updateLocalRoomScore(code: string, player: OnlineRoomPlayer): void {
  const rooms = loadLocalRooms();
  const room = rooms[code];
  if (!room) return;
  const idx = room.players.findIndex((p) => p.displayName === player.displayName);
  if (idx >= 0) {
    room.players[idx] = {
      ...player,
      score: Math.max(room.players[idx].score, player.score),
      waveReached: Math.max(room.players[idx].waveReached, player.waveReached),
    };
  } else {
    room.players.push(player);
  }
  room.players.sort((a, b) => b.score - a.score);
  saveLocalRooms(rooms);
}

export async function createOnlineRoom(
  hostName: string,
  mapId: MapId,
  mode: GameMode
): Promise<OnlineRoomInfo> {
  try {
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostName, mapId, mode }),
    });
    if (res.ok && (res.headers.get('content-type') ?? '').includes('application/json')) {
      const data = (await res.json()) as { room?: OnlineRoomInfo };
      if (data.room) return { ...data.room, isOnlineServer: true };
    }
  } catch {
    // fallback to local room
  }

  const code = generateRoomCode();
  const room: OnlineRoomInfo = {
    code,
    hostName,
    mapId,
    mode,
    players: [
      { displayName: hostName, score: 0, waveReached: 0, updatedAt: Date.now() },
    ],
    isOnlineServer: false,
  };
  const rooms = loadLocalRooms();
  rooms[code] = room;
  saveLocalRooms(rooms);
  return room;
}

export async function fetchOnlineRoom(
  rawCode: string,
  playerName?: string
): Promise<OnlineRoomInfo | null> {
  const code = rawCode.trim().toUpperCase();
  if (code.length !== 6) return null;

  try {
    const url = playerName
      ? `/api/rooms/${code}?join=${encodeURIComponent(playerName)}`
      : `/api/rooms/${code}`;
    const res = await fetch(url);
    if (res.ok && (res.headers.get('content-type') ?? '').includes('application/json')) {
      const data = (await res.json()) as { room?: OnlineRoomInfo };
      if (data.room) return { ...data.room, isOnlineServer: true };
    }
  } catch {
    // fallback local
  }

  const rooms = loadLocalRooms();
  const found = rooms[code];
  if (!found) return null;
  if (
    playerName &&
    !found.players.some((p) => p.displayName === playerName)
  ) {
    found.players.push({
      displayName: playerName,
      score: 0,
      waveReached: 0,
      updatedAt: Date.now(),
    });
    saveLocalRooms(rooms);
  }
  return found;
}


// ================= ANNOUNCEMENTS, GIFTCODES & ADMIN CMS =================

export interface SystemAnnouncement {
  id: number;
  title: string;
  message: string;
  createdAt: number;
}

export interface GiftcodeRedeemResult {
  ok: boolean;
  code?: string;
  rewardStars?: number;
  description?: string;
  error?: string;
}

export interface AdminOverviewData {
  source: 'online' | 'local';
  stats: {
    totalPlayers: number;
    avgScore: number;
    topScore: number;
    totalQuizzes: number;
    activeRooms: number;
  };
  leaderboard: Array<LeaderboardEntry & { updatedAt?: number }>;
  rooms: Array<{
    code: string;
    hostName: string;
    mapId: string;
    mode: string;
    playersCount: number;
    createdAt: number;
  }>;
  giftcodes: Array<{
    code: string;
    rewardStars: number;
    description: string;
    maxUses: number;
    usedCount: number;
    active: boolean;
  }>;
  announcement: SystemAnnouncement | null;
}

const LOCAL_ANNOUNCEMENT_KEY = 'wave_defense_announcement_v1';
const LOCAL_GIFTCODES_KEY = 'wave_defense_giftcodes_v1';

const BUILTIN_GIFTCODES: Record<string, { rewardStars: number; description: string }> = {
  STEM2026: {
    rewardStars: 2,
    description: 'Quà chào mừng Chỉ huy Thành Trì Tri Thức (+2★ Công nghệ)',
  },
  TCYTO: {
    rewardStars: 1,
    description: 'Tiếp viện từ Đại Tướng T-Cyto (+1★ Công nghệ)',
  },
  OXY3D: {
    rewardStars: 1,
    description: 'Phần thưởng Chuyên gia Tọa độ Oxy (+1★ Công nghệ)',
  },
};

export async function fetchActiveAnnouncement(): Promise<SystemAnnouncement | null> {
  try {
    const res = await fetch('/api/announcement', {
      headers: { Accept: 'application/json' },
    });
    if (res.ok && (res.headers.get('content-type') ?? '').includes('application/json')) {
      const data = (await res.json()) as { announcement?: SystemAnnouncement | null };
      return data.announcement ?? null;
    }
  } catch {
    // Fallback local
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_ANNOUNCEMENT_KEY);
    return raw ? (JSON.parse(raw) as SystemAnnouncement) : null;
  } catch {
    return null;
  }
}

export async function redeemGiftcodeApi(rawCode: string): Promise<GiftcodeRedeemResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, error: 'Vui lòng nhập mã Giftcode.' };

  try {
    const res = await fetch('/api/giftcodes/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    if ((res.headers.get('content-type') ?? '').includes('application/json')) {
      return (await res.json()) as GiftcodeRedeemResult;
    }
  } catch {
    // Fallback local
  }

  // Local / offline fallback
  try {
    const raw = window.localStorage.getItem(LOCAL_GIFTCODES_KEY);
    const custom = raw
      ? (JSON.parse(raw) as Record<string, { rewardStars: number; description: string }>)
      : {};
    const hit = custom[code] ?? BUILTIN_GIFTCODES[code];
    if (hit) {
      return {
        ok: true,
        code,
        rewardStars: hit.rewardStars,
        description: hit.description,
      };
    }
  } catch {
    // ignore
  }
  return { ok: false, error: 'Mã Giftcode không tồn tại hoặc đã hết hạn.' };
}

export async function fetchAdminOverview(
  adminKey: string
): Promise<{ ok: true; data: AdminOverviewData } | { ok: false; error: string }> {
  try {
    const res = await fetch('/api/admin/overview', {
      headers: {
        Accept: 'application/json',
        'x-admin-key': adminKey.trim(),
      },
    });
    if (res.status === 401) {
      return { ok: false, error: 'Sai mã khóa Quản trị viên (Admin Key).' };
    }
    if (res.ok && (res.headers.get('content-type') ?? '').includes('application/json')) {
      const data = (await res.json()) as Omit<AdminOverviewData, 'source'>;
      return { ok: true, data: { ...data, source: 'online' } };
    }
  } catch {
    // Fallback local preview for localhost
  }

  if (adminKey.trim() !== 'STEMADMIN2026') {
    return { ok: false, error: 'Sai mã khóa Quản trị viên (gợi ý mặc định: STEMADMIN2026).' };
  }

  const locals = loadLocalEntries()
    .sort((a, b) => b.score - a.score)
    .map((e, i) => ({ ...e, rank: i + 1 }));
  const localRooms = Object.values(loadLocalRooms()).map((r) => ({
    code: r.code,
    hostName: r.hostName,
    mapId: r.mapId,
    mode: r.mode,
    playersCount: r.players.length,
    createdAt: Date.now(),
  }));
  const ann = await fetchActiveAnnouncement();

  return {
    ok: true,
    data: {
      source: 'local',
      stats: {
        totalPlayers: locals.length,
        avgScore:
          locals.length > 0
            ? Math.round(locals.reduce((s, r) => s + r.score, 0) / locals.length)
            : 0,
        topScore: locals[0]?.score ?? 0,
        totalQuizzes: locals.reduce((s, r) => s + r.quizzesCorrect, 0),
        activeRooms: localRooms.length,
      },
      leaderboard: locals,
      rooms: localRooms,
      giftcodes: Object.entries(BUILTIN_GIFTCODES).map(([code, v]) => ({
        code,
        rewardStars: v.rewardStars,
        description: v.description,
        maxUses: 1000,
        usedCount: 0,
        active: true,
      })),
      announcement: ann,
    },
  };
}

export async function adminDeleteLeaderboardEntry(
  adminKey: string,
  userId: string
): Promise<boolean> {
  try {
    const res = await fetch(`/api/admin/leaderboard/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey.trim() },
    });
    if (res.ok) return true;
  } catch {
    // local fallback
  }
  const next = loadLocalEntries().filter((e) => e.userId !== userId);
  saveLocalEntries(next);
  return true;
}

export async function adminDeleteRoom(adminKey: string, code: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/admin/rooms/${encodeURIComponent(code)}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey.trim() },
    });
    if (res.ok) return true;
  } catch {
    // local fallback
  }
  const rooms = loadLocalRooms();
  delete rooms[code.toUpperCase()];
  saveLocalRooms(rooms);
  return true;
}

export async function adminSaveAnnouncement(
  adminKey: string,
  payload: { title?: string; message?: string; clear?: boolean }
): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/announcement', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': adminKey.trim(),
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) return true;
  } catch {
    // local fallback
  }
  if (payload.clear) {
    window.localStorage.removeItem(LOCAL_ANNOUNCEMENT_KEY);
  } else if (payload.title && payload.message) {
    window.localStorage.setItem(
      LOCAL_ANNOUNCEMENT_KEY,
      JSON.stringify({
        id: Date.now(),
        title: payload.title,
        message: payload.message,
        createdAt: Date.now(),
      })
    );
  }
  return true;
}

export async function adminCreateGiftcode(
  adminKey: string,
  payload: { code: string; rewardStars: number; description: string; maxUses: number }
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/admin/giftcodes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': adminKey.trim(),
      },
      body: JSON.stringify(payload),
    });
    if ((res.headers.get('content-type') ?? '').includes('application/json')) {
      return (await res.json()) as { ok: boolean; error?: string };
    }
  } catch {
    // local fallback
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_GIFTCODES_KEY);
    const custom = raw
      ? (JSON.parse(raw) as Record<string, { rewardStars: number; description: string }>)
      : {};
    custom[payload.code.trim().toUpperCase()] = {
      rewardStars: payload.rewardStars,
      description: payload.description,
    };
    window.localStorage.setItem(LOCAL_GIFTCODES_KEY, JSON.stringify(custom));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể lưu Giftcode.' };
  }
}
