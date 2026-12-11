import { create } from 'zustand';
import type { ArenaSkinId } from '../data/arenaSkins';
import type { MapId } from '../data/map';
import {
  DEFAULT_TECH_LEVELS,
  TECH_TREE_NODES,
  getBonusQuizStars,
  getSpentStars,
  type TechLevels,
  type TechNodeId,
} from '../data/techTree';

export type GraphicsQuality = 'high' | 'smooth';

export type CommanderAvatarId = 'hero' | 'macrophage' | 'bcell' | 'tcell';

export interface MatchHistoryEntry {
  id: string;
  timestamp: number;
  mapId: MapId;
  mode: string;
  victory: boolean;
  score: number;
  stars: number;
  waveReached: number;
  kills: number;
  quizzesCorrect: number;
}

export interface DailyQuestProgress {
  dateKey: string;
  matchesPlayed: number;
  winsToday: number;
  quizzesToday: number;
  claimedIds: string[];
}

export function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createFreshDaily(): DailyQuestProgress {
  return {
    dateKey: getTodayDateKey(),
    matchesPlayed: 0,
    winsToday: 0,
    quizzesToday: 0,
    claimedIds: [],
  };
}

export interface AccountProgress {
  starsByMap: Record<MapId, number>;
  bestCampaignHp: number;
  bestEndlessWave: number;
  totalQuizzesCorrect: number;
  achievements: string[];
  techLevels: TechLevels;
  bonusGiftStars: number;
  redeemedCodes: string[];
  avatarId: CommanderAvatarId;
  matchHistory: MatchHistoryEntry[];
  daily: DailyQuestProgress;
}

export const DEFAULT_ACCOUNT_PROGRESS: AccountProgress = {
  starsByMap: {
    bloodstream: 0,
    lymph_junction: 0,
    toxic_marsh: 0,
  },
  bestCampaignHp: 0,
  bestEndlessWave: 0,
  totalQuizzesCorrect: 0,
  achievements: [],
  techLevels: { ...DEFAULT_TECH_LEVELS },
  bonusGiftStars: 0,
  redeemedCodes: [],
  avatarId: 'hero',
  matchHistory: [],
  daily: createFreshDaily(),
};

const DEFAULT_PROGRESS = DEFAULT_ACCOUNT_PROGRESS;

interface PersistedSettings {
  graphicsQuality: GraphicsQuality;
  arenaSkin: ArenaSkinId;
  selectedMapId: MapId;
  showFps: boolean;
  academicMode: boolean;
  soundMuted: boolean;
  sfxVolume: number;
  bgmVolume: number;
  onboardingDismissed: boolean;
  profilesByUserId: Record<string, AccountProgress>;
}

const STORAGE_KEY = 'wave_defense_settings_v2';

const DEFAULT_SETTINGS: PersistedSettings = {
  graphicsQuality: 'high',
  arenaSkin: 'bio_neon',
  selectedMapId: 'bloodstream',
  showFps: false,
  academicMode: true,
  soundMuted: false,
  sfxVolume: 0.75,
  bgmVolume: 0.32,
  onboardingDismissed: false,
  profilesByUserId: {},
};

function loadSettings(): PersistedSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      profilesByUserId: parsed.profilesByUserId ?? {},
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(next: PersistedSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

function getProfile(
  profiles: Record<string, AccountProgress>,
  userId: string
): AccountProgress {
  const existing = profiles[userId];
  if (!existing) {
    return {
      ...DEFAULT_PROGRESS,
      starsByMap: { ...DEFAULT_PROGRESS.starsByMap },
      achievements: [],
      techLevels: { ...DEFAULT_TECH_LEVELS },
      redeemedCodes: [],
      matchHistory: [],
      daily: createFreshDaily(),
    };
  }
  const today = getTodayDateKey();
  const daily =
    existing.daily && existing.daily.dateKey === today
      ? { ...existing.daily, claimedIds: [...(existing.daily.claimedIds ?? [])] }
      : createFreshDaily();
  return {
    ...DEFAULT_PROGRESS,
    ...existing,
    starsByMap: { ...DEFAULT_PROGRESS.starsByMap, ...existing.starsByMap },
    achievements: [...(existing.achievements ?? [])],
    techLevels: { ...DEFAULT_TECH_LEVELS, ...(existing.techLevels ?? {}) },
    bonusGiftStars: existing.bonusGiftStars ?? 0,
    redeemedCodes: [...(existing.redeemedCodes ?? [])],
    avatarId: existing.avatarId ?? 'hero',
    matchHistory: [...(existing.matchHistory ?? [])],
    daily,
  };
}

interface SettingsStore extends PersistedSettings {
  setGraphicsQuality: (q: GraphicsQuality) => void;
  setArenaSkin: (skin: ArenaSkinId) => void;
  setSelectedMapId: (mapId: MapId) => void;
  setShowFps: (show: boolean) => void;
  setAcademicMode: (on: boolean) => void;
  setSoundMuted: (muted: boolean) => void;
  setSfxVolume: (v: number) => void;
  setBgmVolume: (v: number) => void;
  dismissOnboarding: () => void;
  getAccountProgress: (userId: string) => AccountProgress;
  recordCampaignWin: (
    userId: string,
    mapId: MapId,
    remainingHp: number,
    stars: number
  ) => void;
  recordEndlessWave: (userId: string, wave: number) => void;
  incrementQuizCorrect: (userId: string) => void;
  upgradeTechNode: (userId: string, nodeId: TechNodeId) => boolean;
  resetTechTree: (userId: string) => void;
  recordMatchHistory: (userId: string, entry: Omit<MatchHistoryEntry, 'id' | 'timestamp'>) => void;
  claimDailyQuest: (userId: string, questId: string, rewardStars: number) => boolean;
  applyGiftcodeReward: (userId: string, code: string, rewardStars: number) => boolean;
  setAvatarId: (userId: string, avatarId: CommanderAvatarId) => void;
}

const initial = loadSettings();

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...initial,
  setGraphicsQuality: (graphicsQuality) => {
    set({ graphicsQuality });
    saveSettings({ ...get(), graphicsQuality });
  },
  setArenaSkin: (arenaSkin) => {
    set({ arenaSkin });
    saveSettings({ ...get(), arenaSkin });
  },
  setSelectedMapId: (selectedMapId) => {
    set({ selectedMapId });
    saveSettings({ ...get(), selectedMapId });
  },
  setShowFps: (showFps) => {
    set({ showFps });
    saveSettings({ ...get(), showFps });
  },
  setAcademicMode: (academicMode) => {
    set({ academicMode });
    saveSettings({ ...get(), academicMode });
  },
  setSoundMuted: (soundMuted) => {
    set({ soundMuted });
    saveSettings({ ...get(), soundMuted });
  },
  setSfxVolume: (sfxVolume) => {
    set({ sfxVolume });
    saveSettings({ ...get(), sfxVolume });
  },
  setBgmVolume: (bgmVolume) => {
    set({ bgmVolume });
    saveSettings({ ...get(), bgmVolume });
  },
  dismissOnboarding: () => {
    set({ onboardingDismissed: true });
    saveSettings({ ...get(), onboardingDismissed: true });
  },
  getAccountProgress: (userId) => getProfile(get().profilesByUserId, userId),
  recordCampaignWin: (userId, mapId, remainingHp, stars) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    p.bestCampaignHp = Math.max(p.bestCampaignHp, remainingHp);
    p.starsByMap[mapId] = Math.max(p.starsByMap[mapId] ?? 0, stars);
    if (!p.achievements.includes('first_win')) p.achievements.push('first_win');
    if (stars >= 3 && !p.achievements.includes('three_stars')) {
      p.achievements.push('three_stars');
    }
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
  },
  recordEndlessWave: (userId, wave) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    p.bestEndlessWave = Math.max(p.bestEndlessWave, wave);
    if (wave >= 8 && !p.achievements.includes('endless_8')) {
      p.achievements.push('endless_8');
    }
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
  },
  incrementQuizCorrect: (userId) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    p.totalQuizzesCorrect += 1;
    p.daily.quizzesToday += 1;
    if (p.totalQuizzesCorrect >= 5 && !p.achievements.includes('quiz_master')) {
      p.achievements.push('quiz_master');
    }
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
  },
  upgradeTechNode: (userId, nodeId) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    const def = TECH_TREE_NODES.find((n) => n.id === nodeId);
    if (!def) return false;
    const currentLv = p.techLevels[nodeId] ?? 0;
    if (currentLv >= def.maxLevel) return false;

    const mapStars = Object.values(p.starsByMap).reduce((s, v) => s + v, 0);
    const totalStars =
      mapStars + getBonusQuizStars(p.totalQuizzesCorrect) + (p.bonusGiftStars ?? 0);
    const availableStars = totalStars - getSpentStars(p.techLevels);
    const nextCost = def.costPerLevel[currentLv];
    if (availableStars < nextCost) return false;

    p.techLevels = { ...p.techLevels, [nodeId]: currentLv + 1 };
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
    return true;
  },
  resetTechTree: (userId) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    p.techLevels = { ...DEFAULT_TECH_LEVELS };
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
  },
  recordMatchHistory: (userId, entry) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    const fullEntry: MatchHistoryEntry = {
      ...entry,
      id: `mh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    p.matchHistory = [fullEntry, ...p.matchHistory].slice(0, 15);
    p.daily.matchesPlayed += 1;
    if (entry.victory) p.daily.winsToday += 1;
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
  },
  claimDailyQuest: (userId, questId, rewardStars) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    if (p.daily.claimedIds.includes(questId)) return false;
    p.daily.claimedIds.push(questId);
    p.bonusGiftStars = (p.bonusGiftStars ?? 0) + rewardStars;
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
    return true;
  },
  applyGiftcodeReward: (userId, code, rewardStars) => {
    const clean = code.trim().toUpperCase();
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    if (p.redeemedCodes.includes(clean)) return false;
    p.redeemedCodes.push(clean);
    p.bonusGiftStars = (p.bonusGiftStars ?? 0) + rewardStars;
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
    return true;
  },
  setAvatarId: (userId, avatarId) => {
    const profiles = { ...get().profilesByUserId };
    const p = getProfile(profiles, userId);
    p.avatarId = avatarId;
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
  },
}));
