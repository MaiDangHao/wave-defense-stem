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
