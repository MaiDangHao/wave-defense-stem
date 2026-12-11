import { create } from 'zustand';
import type { ArenaSkinId } from '../data/arenaSkins';
import type { MapId } from '../data/map';

export type GraphicsQuality = 'high' | 'smooth';

export interface AccountProgress {
  starsByMap: Record<MapId, number>;
  bestCampaignHp: number;
  bestEndlessWave: number;
  totalQuizzesCorrect: number;
  achievements: string[];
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
    };
  }
  return {
    ...DEFAULT_PROGRESS,
    ...existing,
    starsByMap: { ...DEFAULT_PROGRESS.starsByMap, ...existing.starsByMap },
    achievements: [...(existing.achievements ?? [])],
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
    if (p.totalQuizzesCorrect >= 5 && !p.achievements.includes('quiz_master')) {
      p.achievements.push('quiz_master');
    }
    profiles[userId] = p;
    set({ profilesByUserId: profiles });
    saveSettings({ ...get(), profilesByUserId: profiles });
  },
}));
