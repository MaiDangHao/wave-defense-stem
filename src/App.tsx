import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import { soundEngine } from './audio/soundEngine';
import { CompendiumModal } from './components/CompendiumModal';
import { EndGameModal, WaveSummaryModal } from './components/GameModals';
import { PortraitLockOverlay } from './components/PortraitLockOverlay';
import { QuizModal } from './components/QuizModal';
import { SettingsModal } from './components/SettingsModal';
import { SidebarPanel } from './components/SidebarPanel';
import { TopBar } from './components/TopBar';
import {
  SPELL_CONFIG,
  castSpellAt,
  claimQuizReward,
  closeWaveSummary,
  commandHeroMove,
  computeMatchScore,
  computeStarRating,
  createInitialGameState,
  getWaveDefinition,
  placeTowerAt,
  repairFortress,
  resolveBossQuiz,
  selectSpellToCast,
  selectTowerAt,
  selectTowerToPlace,
  sellTower,
  setHoverWorldPos,
  startNewGame,
  startNextWave,
  toggleHeroSelected,
  updateTowerAim,
  updateTowerCurvature,
  upgradeTower,
} from './game/engine';
import { dist } from './game/math';
import type {
  ActiveSpellType,
  GameMode,
  GamePhase,
  GameState,
  GameStats,
  HeroState,
  ImmuneMemoryState,
  StemMission,
  Tower,
  TowerType,
  Vec2,
} from './game/types';
import { computeTechBonuses } from './data/techTree';
import {
  fetchActiveAnnouncement,
  submitMatchScore,
  type SystemAnnouncement,
} from './network/onlineApi';
import { AdminDashboardModal } from './portal/AdminDashboardModal';
import { AuthModal } from './portal/AuthModal';
import { LandingPage } from './portal/LandingPage';
import { LeaderboardModal } from './portal/LeaderboardModal';
import { ModeMenu } from './portal/ModeMenu';
import { OnlineRoomModal } from './portal/OnlineRoomModal';
import { ProfileHubModal } from './portal/ProfileHubModal';
import { TechTreeModal } from './portal/TechTreeModal';
import { Scene3D } from './scene/Scene3D';
import { SPRITE_PATHS } from './scene/spriteTextures';
import { useAuthStore } from './store/authStore';
import { useSettingsStore } from './store/settingsStore';
import { enterFullscreenLandscape } from './utils/fullscreenLandscape';

type AppScreen = 'landing' | 'modes' | 'game';

interface HudSnapshot {
  mode: GameMode;
  phase: GamePhase;
  waveIndex: number;
  totalWaves: number | null;
  quizUsedThisWave: boolean;
  atp: number;
  hp: number;
  maxHp: number;
  repairCost: number;
  speedMultiplier: 1 | 2;
  paused: boolean;
  remainingEnemies: number;
  placingTowerType: TowerType | null;
  activeSpellTargeting: ActiveSpellType | null;
  spellCooldowns: Record<ActiveSpellType, number>;
  hero: HeroState;
  selectedTower: Tower | null;
  hoverWorldPos: Vec2 | null;
  memory: ImmuneMemoryState;
  stats: GameStats;
  currentMission: StemMission;
  matchScore: number;
  lastWaveSummaryNumber: number | null;
  pendingBossQuizEnemyId: string | null;
}

function createHudSnapshot(state: GameState): HudSnapshot {
  const selected = state.selectedTowerId
    ? state.towers.find((t) => t.id === state.selectedTowerId) ?? null
    : null;

  return {
    mode: state.mode,
    phase: state.phase,
    waveIndex: state.waveIndex,
    totalWaves: state.totalWaves,
    quizUsedThisWave: state.quizUsedThisWave,
    atp: state.atp,
    hp: state.hp,
    maxHp: state.maxHp,
    repairCost: state.techBonuses.repairCost,
    speedMultiplier: state.speedMultiplier,
    paused: state.paused,
    remainingEnemies: state.enemies.length + state.spawnQueue.length,
    placingTowerType: state.placingTowerType,
    activeSpellTargeting: state.activeSpellTargeting,
    spellCooldowns: { ...state.spellCooldowns },
    hero: { ...state.hero, pos: { ...state.hero.pos } },
    selectedTower: selected ? { ...selected, pos: { ...selected.pos } } : null,
    hoverWorldPos: state.hoverWorldPos ? { ...state.hoverWorldPos } : null,
    memory: {
      bacteria: { ...state.memory.bacteria },
      virus: { ...state.memory.virus },
      toxin: { ...state.memory.toxin },
    },
    stats: {
      ...state.stats,
      killsByType: { ...state.stats.killsByType },
      damageBySource: { ...state.stats.damageBySource },
      quadrantsUsed: [...state.stats.quadrantsUsed],
    },
    currentMission: { ...state.currentMission },
    matchScore: computeMatchScore(state),
    lastWaveSummaryNumber: state.lastWaveSummaryNumber,
    pendingBossQuizEnemyId: state.pendingBossQuizEnemyId,
  };
}

export function App() {
  const [screen, setScreen] = useState<AppScreen>('landing');
  const [showCompendium, setShowCompendium] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showOnlineRoom, setShowOnlineRoom] = useState(false);
  const [showTechTree, setShowTechTree] = useState(false);
  const [profileHubTab, setProfileHubTab] = useState<
    'profile' | 'daily' | 'history' | 'giftcode' | null
  >(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [announcement, setAnnouncement] = useState<SystemAnnouncement | null>(null);
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [waveBanner, setWaveBanner] = useState<{ num: number; title: string } | null>(
    null
  );
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | null>(null);
  const scoreSubmittedRef = useRef(false);

  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const arenaSkin = useSettingsStore((s) => s.arenaSkin);
  const selectedMapId = useSettingsStore((s) => s.selectedMapId);
  const showFps = useSettingsStore((s) => s.showFps);
  const academicMode = useSettingsStore((s) => s.academicMode);
  const soundMuted = useSettingsStore((s) => s.soundMuted);
  const sfxVolume = useSettingsStore((s) => s.sfxVolume);
  const bgmVolume = useSettingsStore((s) => s.bgmVolume);
  const onboardingDismissed = useSettingsStore((s) => s.onboardingDismissed);
  const setGraphicsQuality = useSettingsStore((s) => s.setGraphicsQuality);
  const setAcademicMode = useSettingsStore((s) => s.setAcademicMode);
  const setSoundMuted = useSettingsStore((s) => s.setSoundMuted);
  const setSelectedMapId = useSettingsStore((s) => s.setSelectedMapId);
  const dismissOnboarding = useSettingsStore((s) => s.dismissOnboarding);
  const recordCampaignWin = useSettingsStore((s) => s.recordCampaignWin);
  const recordEndlessWave = useSettingsStore((s) => s.recordEndlessWave);
  const recordMatchHistory = useSettingsStore((s) => s.recordMatchHistory);
  const incrementQuizCorrect = useSettingsStore((s) => s.incrementQuizCorrect);
  const profilesByUserId = useSettingsStore((s) => s.profilesByUserId);
  const authUser = useAuthStore((s) => s.user);
  const activeUserId = authUser?.id ?? 'guest';
  const activeTechBonuses = computeTechBonuses(
    profilesByUserId[activeUserId]?.techLevels
  );

  const stateRef = useRef<GameState>(createInitialGameState('campaign'));
  const fpsBadgeRef = useRef<HTMLSpanElement | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(() =>
    createHudSnapshot(createInitialGameState('campaign'))
  );

  const syncHud = useCallback(() => {
    const state = stateRef.current;
    if (
      (state.phase === 'VICTORY' || state.phase === 'DEFEAT') &&
      !scoreSubmittedRef.current
    ) {
      scoreSubmittedRef.current = true;
      const stars =
        state.phase === 'VICTORY' ? computeStarRating(state.hp, state.maxHp) : 0;
      if (state.phase === 'VICTORY' && state.mode === 'campaign') {
        recordCampaignWin(activeUserId, state.mapId, state.hp, stars);
      } else if (state.phase === 'DEFEAT' && state.mode === 'endless') {
        recordEndlessWave(activeUserId, state.waveIndex + 1);
      }
      const matchScore = computeMatchScore(state);
      recordMatchHistory(activeUserId, {
        mapId: state.mapId,
        mode: state.mode,
        victory: state.phase === 'VICTORY',
        score: matchScore,
        stars,
        waveReached: state.waveIndex + 1,
        kills: state.stats.totalKills,
        quizzesCorrect: state.stats.quizzesCorrectThisMatch,
      });
      void submitMatchScore({
        userId: activeUserId,
        username: authUser?.username ?? 'guest',
        displayName: authUser?.displayName ?? 'Chỉ Huy Khách',
        score: matchScore,
        stars,
        waveReached: state.waveIndex + 1,
        quizzesCorrect: state.stats.quizzesCorrectThisMatch,
        roomCode: activeRoomCode,
      });
    }
    setHud(createHudSnapshot(state));
  }, [
    activeRoomCode,
    activeUserId,
    authUser,
    recordCampaignWin,
    recordEndlessWave,
    recordMatchHistory,
  ]);

  const reloadAnnouncement = useCallback(() => {
    void fetchActiveAnnouncement().then((ann) => setAnnouncement(ann));
  }, []);

  useEffect(() => {
    reloadAnnouncement();
  }, [reloadAnnouncement]);

  // Sync audio volumes & mute state
  useEffect(() => {
    soundEngine.configure({
      muted: soundMuted,
      sfxVolume,
      bgmVolume,
    });
  }, [soundMuted, sfxVolume, bgmVolume]);

  // Unlock Web Audio on first user interaction anywhere on the page
  useEffect(() => {
    const handleFirstGesture = () => {
      if (!soundMuted) {
        soundEngine.unlock();
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [soundMuted]);

  // Adaptive BGM mood based on current screen & wave phase
  useEffect(() => {
    if (screen !== 'game') {
      soundEngine.setBgmMood('chill');
      return;
    }
    if (hud.phase === 'WAVE' && !hud.paused) {
      const isBossWave =
        hud.mode === 'boss_rush' ||
        (hud.mode === 'campaign' && hud.waveIndex >= 5) ||
        (hud.mode === 'endless' && (hud.waveIndex + 1) % 3 === 0);
      soundEngine.setBgmMood(isBossWave ? 'boss' : 'wave');
    } else if (hud.phase === 'PREP') {
      soundEngine.setBgmMood('prep');
    } else {
      soundEngine.setBgmMood('off');
    }
  }, [screen, hud.phase, hud.paused, hud.mode, hud.waveIndex]);

  // Keep engine academicMode aligned with settings store
  useEffect(() => {
    stateRef.current.academicMode = academicMode;
  }, [academicMode]);

  // Keyboard shortcuts during gameplay
  useEffect(() => {
    if (screen !== 'game') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const state = stateRef.current;
      if (e.key === 'Escape') {
        selectTowerToPlace(state, null);
        selectSpellToCast(state, null);
        toggleHeroSelected(state, false);
        state.selectedTowerId = null;
        syncHud();
      } else if (e.key === 'h' || e.key === 'H') {
        toggleHeroSelected(state);
        syncHud();
      } else if (e.key === '1' && state.phase === 'WAVE') {
        selectSpellToCast(
          state,
          state.activeSpellTargeting === 'antibody_storm'
            ? null
            : 'antibody_storm'
        );
        syncHud();
      } else if (e.key === '2' && state.phase === 'WAVE') {
        selectSpellToCast(
          state,
          state.activeSpellTargeting === 'reinforcements'
            ? null
            : 'reinforcements'
        );
        syncHud();
      } else if (
        e.key === ' ' &&
        state.phase === 'WAVE' &&
        !state.pendingBossQuizEnemyId
      ) {
        e.preventDefault();
        state.paused = !state.paused;
        syncHud();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, syncHud]);

  const handleLaunchMode = (mode: GameMode) => {
    void enterFullscreenLandscape();
    soundEngine.unlock();
    soundEngine.playClick();
    scoreSubmittedRef.current = false;
    setActiveRoomCode(null);
    startNewGame(stateRef.current, mode, selectedMapId, activeTechBonuses);
    stateRef.current.academicMode = academicMode;
    setScreen('game');
    syncHud();
  };

  const handleLaunchOnlineRoom = (
    roomCode: string,
    mapId: typeof selectedMapId,
    mode: GameMode
  ) => {
    void enterFullscreenLandscape();
    soundEngine.unlock();
    soundEngine.playClick();
    scoreSubmittedRef.current = false;
    setActiveRoomCode(roomCode);
    setSelectedMapId(mapId);
    setShowOnlineRoom(false);
    startNewGame(stateRef.current, mode, mapId, activeTechBonuses);
    stateRef.current.academicMode = academicMode;
    setScreen('game');
    syncHud();
  };

  const handleHoverWorld = useCallback((worldPos: Vec2 | null) => {
    setHoverWorldPos(stateRef.current, worldPos);
  }, []);

  const handleClickWorld = useCallback(
    (worldPos: Vec2) => {
      const state = stateRef.current;
      if (state.activeSpellTargeting) {
        castSpellAt(state, worldPos);
        syncHud();
        return;
      }
      if (state.hero.selected) {
        commandHeroMove(state, worldPos);
        syncHud();
        return;
      }
      if (state.placingTowerType) {
        placeTowerAt(state, worldPos);
        syncHud();
        return;
      }
      // Click directly on Hero to select & command movement
      if (
        state.hero.respawnTimer <= 0 &&
        dist(worldPos, state.hero.pos) <= 0.95
      ) {
        toggleHeroSelected(state, true);
        syncHud();
        return;
      }
      selectTowerAt(state, worldPos);
      syncHud();
    },
    [syncHud]
  );

  const handleToggleHero = () => {
    toggleHeroSelected(stateRef.current);
    syncHud();
  };

  const handleToggleSpell = (spell: ActiveSpellType) => {
    const state = stateRef.current;
    selectSpellToCast(
      state,
      state.activeSpellTargeting === spell ? null : spell
    );
    syncHud();
  };

  const handleRestartCurrent = () => {
    scoreSubmittedRef.current = false;
    startNewGame(
      stateRef.current,
      stateRef.current.mode,
      stateRef.current.mapId,
      activeTechBonuses
    );
    stateRef.current.academicMode = academicMode;
    syncHud();
  };

  const handleRepairFortress = () => {
    if (repairFortress(stateRef.current)) {
      syncHud();
    }
  };

  const handleStartWave = () => {
    const started = startNextWave(stateRef.current);
    if (started) {
      const wDef = getWaveDefinition(
        stateRef.current.mode,
        stateRef.current.waveIndex
      );
      setWaveBanner({ num: wDef.waveNumber, title: wDef.title });
      window.setTimeout(() => setWaveBanner(null), 2400);
    }
    syncHud();
  };

  const handleToggleSpeed = () => {
    const state = stateRef.current;
    state.speedMultiplier = state.speedMultiplier === 1 ? 2 : 1;
    syncHud();
  };

  const handleTogglePause = () => {
    const state = stateRef.current;
    state.paused = !state.paused;
    syncHud();
  };

  const handleToggleAcademic = () => {
    setAcademicMode(!academicMode);
  };

  const handleToggleGraphics = () => {
    setGraphicsQuality(graphicsQuality === 'high' ? 'smooth' : 'high');
  };

  const handleSelectPlaceTower = (type: TowerType | null) => {
    selectTowerToPlace(stateRef.current, type);
    syncHud();
  };

  const handleChangeAim = (towerId: string, angleDeg: number) => {
    updateTowerAim(stateRef.current, towerId, angleDeg);
    syncHud();
  };

  const handleChangeCurvature = (towerId: string, curvature: number) => {
    updateTowerCurvature(stateRef.current, towerId, curvature);
    syncHud();
  };

  const handleUpgradeTower = (towerId: string) => {
    upgradeTower(stateRef.current, towerId);
    syncHud();
  };

  const handleSellTower = (towerId: string) => {
    sellTower(stateRef.current, towerId);
    syncHud();
  };

  const handleContinueAfterSummary = () => {
    closeWaveSummary(stateRef.current);
    syncHud();
  };

  const handleQuizComplete = (isCorrect: boolean, rewardAtp: number) => {
    claimQuizReward(stateRef.current, isCorrect, rewardAtp);
    soundEngine.playQuizResult(isCorrect);
    if (isCorrect) {
      incrementQuizCorrect(activeUserId);
    }
    syncHud();
  };

  const handleBossQuizComplete = (isCorrect: boolean) => {
    resolveBossQuiz(stateRef.current, isCorrect);
    if (isCorrect) {
      incrementQuizCorrect(activeUserId);
    }
    syncHud();
  };

  const anyModalOpen =
    showCompendium ||
    showSettings ||
    showQuiz ||
    hud.pendingBossQuizEnemyId !== null ||
    showLeaderboard ||
    showOnlineRoom ||
    showTechTree ||
    profileHubTab !== null ||
    showAdmin ||
    authModalTab !== null ||
    hud.phase === 'WAVE_SUMMARY' ||
    hud.phase === 'VICTORY' ||
    hud.phase === 'DEFEAT';

  return (
    <>
      {screen === 'landing' && (
        <LandingPage
          soundMuted={soundMuted}
          announcement={announcement}
          onToggleSound={() => {
            const nextMuted = !soundMuted;
            setSoundMuted(nextMuted);
            if (!nextMuted) {
              soundEngine.unlock();
            }
          }}
          onEnterPortal={() => {
            void enterFullscreenLandscape();
            setScreen('modes');
          }}
          onOpenCompendium={() => setShowCompendium(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenProfileHub={(tab = 'profile') => setProfileHubTab(tab)}
          onOpenAdmin={() => setShowAdmin(true)}
          onOpenAuth={(tab) => setAuthModalTab(tab)}
        />
      )}

      {screen === 'modes' && (
        <ModeMenu
          onSelectMode={handleLaunchMode}
          onBackHome={() => setScreen('landing')}
          onOpenCompendium={() => setShowCompendium(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenOnlineRoom={() => setShowOnlineRoom(true)}
          onOpenTechTree={() => setShowTechTree(true)}
          onOpenProfileHub={(tab = 'profile') => setProfileHubTab(tab)}
          onOpenAdmin={() => setShowAdmin(true)}
          onOpenAuth={(tab) => setAuthModalTab(tab)}
        />
      )}

      {screen === 'game' && (
        <div className="app-shell">
          <TopBar
            mode={hud.mode}
            phase={hud.phase}
            waveIndex={hud.waveIndex}
            totalWaves={hud.totalWaves}
            atp={hud.atp}
            hp={hud.hp}
            maxHp={hud.maxHp}
            speedMultiplier={hud.speedMultiplier}
            paused={hud.paused}
            academicMode={academicMode}
            graphicsQuality={graphicsQuality}
            soundMuted={soundMuted}
            quizUsedThisWave={hud.quizUsedThisWave}
            remainingEnemies={hud.remainingEnemies}
            onBackHome={() => setScreen('landing')}
            onBackToModes={() => setScreen('modes')}
            onStartWave={handleStartWave}
            onToggleSpeed={handleToggleSpeed}
            onTogglePause={handleTogglePause}
            onToggleAcademic={handleToggleAcademic}
            onToggleGraphics={handleToggleGraphics}
            onToggleSound={() => setSoundMuted(!soundMuted)}
            onOpenQuiz={() => setShowQuiz(true)}
            onOpenCompendium={() => setShowCompendium(true)}
            onOpenSettings={() => setShowSettings(true)}
            onRestart={handleRestartCurrent}
          />

          <main className="game-layout">
            <div
              className={`canvas-stage ${hud.placingTowerType || hud.activeSpellTargeting || hud.hero.selected ? 'cursor-crosshair' : ''}`}
            >
              <Scene3D
                stateRef={stateRef}
                mapId={selectedMapId}
                arenaSkin={arenaSkin}
                graphicsQuality={graphicsQuality}
                academicMode={academicMode}
                hideHtmlOverlays={anyModalOpen}
                hp={hud.hp}
                maxHp={hud.maxHp}
                showFps={showFps}
                fpsBadgeRef={fpsBadgeRef}
                onSyncHud={syncHud}
                onHoverWorld={handleHoverWorld}
                onClickWorld={handleClickWorld}
              />

              {showFps && (
                <span ref={fpsBadgeRef} className="fps-badge">
                  60 FPS
                </span>
              )}

              {/* Low-HP Dramatic Crimson Vignette */}
              {hud.hp <= 6 && hud.hp > 0 && (
                <div className="low-hp-vignette" aria-hidden="true" />
              )}

              {/* Animated Game Wave Start Banner */}
              {waveBanner && (
                <div className="wave-announce-banner" key={waveBanner.num}>
                  <span className="wave-announce-kicker">⚔ ĐỢT TẤN CÔNG #{waveBanner.num}</span>
                  <strong>{waveBanner.title}</strong>
                </div>
              )}

              {/* Live STEM Learning Mission Tracker */}
              {!anyModalOpen && (
                <div
                  className={`stem-mission-card ${hud.currentMission.completed ? 'is-done' : ''}`}
                >
                  <div className="stem-mission-top">
                    <span className="stem-mission-tag">
                      🎯 MỤC TIÊU HỌC · {hud.currentMission.subject}
                    </span>
                    <span className="stem-mission-reward">
                      {hud.currentMission.completed
                        ? '✓ HOÀN THÀNH'
                        : `+${hud.currentMission.rewardAtp} ATP`}
                    </span>
                  </div>
                  <div className="stem-mission-title">
                    {hud.currentMission.title} ({hud.currentMission.progress}/
                    {hud.currentMission.target})
                  </div>
                  <div className="stem-mission-goal">
                    {hud.currentMission.learningGoal}
                  </div>
                  {activeRoomCode && (
                    <div className="room-active-chip">
                      🌐 Phòng Online: <strong>{activeRoomCode}</strong> · Điểm:{' '}
                      <strong>{hud.matchScore.toLocaleString()}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* 3-Step Quick Onboarding Guide on Wave 1 */}
              {!onboardingDismissed && hud.waveIndex === 0 && !anyModalOpen && (
                <div className="onboarding-bar">
                  <span>
                    <strong>Hướng dẫn nhanh:</strong> ① Đặt <b>Đại thực bào</b> sát góc cua · ② Bấm{' '}
                    <b>H</b> điều động <b>Hero T-Cyto</b> · ③ Bấm <b>Bắt đầu Wave</b> &amp; dùng phím{' '}
                    <b>1 / 2</b> tung chiêu!
                  </span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={dismissOnboarding}
                  >
                    Đã hiểu ✕
                  </button>
                </div>
              )}

              {/* Kingdom Rush Hero Portrait + Active Spell Dock */}
              {(hud.phase === 'PREP' || hud.phase === 'WAVE') && (
                <div className="spell-dock">
                  <button
                    type="button"
                    className={`spell-btn hero-dock-btn ${hud.hero.selected ? 'is-targeting' : ''} ${hud.hero.respawnTimer > 0 ? 'is-cooldown' : ''}`}
                    disabled={hud.hero.respawnTimer > 0}
                    onClick={handleToggleHero}
                    title="Chọn Đại Tướng T-Cyto (phím H) rồi nhấp lên bản đồ để điều động tự do"
                  >
                    <span className="spell-hotkey">H</span>
                    <img
                      src={SPRITE_PATHS.hero_idle}
                      alt="Đại Tướng T-Cyto"
                      className="dock-sprite-icon"
                    />
                    <span className="spell-name">
                      {hud.hero.respawnTimer > 0
                        ? `Hồi sinh ${Math.ceil(hud.hero.respawnTimer)}s`
                        : `T-Cyto (${Math.round(hud.hero.hp)} HP)`}
                    </span>
                  </button>

                  {hud.phase === 'WAVE' &&
                    (['antibody_storm', 'reinforcements'] as const).map((spellId) => {
                      const cfg = SPELL_CONFIG[spellId];
                      const cd = hud.spellCooldowns[spellId];
                      const ready = cd <= 0;
                      const active = hud.activeSpellTargeting === spellId;
                      return (
                        <button
                          key={spellId}
                          type="button"
                          className={`spell-btn ${active ? 'is-targeting' : ''} ${!ready ? 'is-cooldown' : ''}`}
                          disabled={!ready}
                          onClick={() => handleToggleSpell(spellId)}
                          title={
                            spellId === 'antibody_storm'
                              ? 'Giáng Bão Kháng Thể AoE (R = 2.6) gây 135 sát thương & gắn cờ'
                              : 'Triệu hồi 2 Bạch cầu chặn đường giữ chân mầm bệnh trong 11 giây'
                          }
                        >
                          <span className="spell-hotkey">{cfg.key}</span>
                          {spellId === 'reinforcements' ? (
                            <img
                              src={SPRITE_PATHS.guard_idle}
                              alt="Bạch Cầu Tiếp Viện"
                              className="dock-sprite-icon"
                            />
                          ) : (
                            <span className="spell-icon">⚡</span>
                          )}
                          <span className="spell-name">{cfg.name}</span>
                          {!ready && (
                            <span className="spell-cd">{Math.ceil(cd)}s</span>
                          )}
                        </button>
                      );
                    })}
                </div>
              )}

              {(hud.placingTowerType || hud.activeSpellTargeting || hud.hero.selected) && (
                <div className="canvas-hint-bar">
                  {hud.hero.selected
                    ? 'Nhấp vào bất kỳ điểm nào trên bản đồ Oxy để điều động Đại Tướng T-Cyto · Esc để hủy'
                    : hud.activeSpellTargeting
                      ? `Nhấp lên bản đồ Oxy để tung ${SPELL_CONFIG[hud.activeSpellTargeting].name} · Nhấn Esc để hủy`
                      : 'Nhấp lên mặt phẳng tọa độ 3D Oxy để đặt tháp · Nhấn Esc để hủy'}
                </div>
              )}
            </div>

            <SidebarPanel
              mode={hud.mode}
              phase={hud.phase}
              waveIndex={hud.waveIndex}
              atp={hud.atp}
              hp={hud.hp}
              maxHp={hud.maxHp}
              repairCost={hud.repairCost}
              academicMode={academicMode}
              placingTowerType={hud.placingTowerType}
              selectedTower={hud.selectedTower}
              memory={hud.memory}
              onSelectPlaceTower={handleSelectPlaceTower}
              onChangeAim={handleChangeAim}
              onChangeCurvature={handleChangeCurvature}
              onUpgradeTower={handleUpgradeTower}
              onSellTower={handleSellTower}
              onRepairFortress={handleRepairFortress}
            />
          </main>

          {hud.phase === 'WAVE_SUMMARY' && hud.lastWaveSummaryNumber !== null && (
            <WaveSummaryModal
              mode={hud.mode}
              waveNumber={hud.lastWaveSummaryNumber}
              totalWaves={hud.totalWaves}
              onContinue={handleContinueAfterSummary}
            />
          )}

          {(hud.phase === 'VICTORY' || hud.phase === 'DEFEAT') && (
            <EndGameModal
              victory={hud.phase === 'VICTORY'}
              mode={hud.mode}
              hp={hud.hp}
              maxHp={hud.maxHp}
              waveReached={hud.waveIndex + 1}
              matchScore={hud.matchScore}
              stats={hud.stats}
              memory={hud.memory}
              onRestart={handleRestartCurrent}
              onBackToModes={() => setScreen('modes')}
              onOpenLeaderboard={() => setShowLeaderboard(true)}
            />
          )}
        </div>
      )}

      {showCompendium && (
        <CompendiumModal onClose={() => setShowCompendium(false)} />
      )}

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onOpenAuth={(tab) => setAuthModalTab(tab)}
        />
      )}

      {authModalTab !== null && (
        <AuthModal
          initialTab={authModalTab}
          onSuccess={() => {
            setAuthModalTab(null);
            if (screen === 'landing') {
              setScreen('modes');
            }
          }}
          onClose={() => setAuthModalTab(null)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal onClose={() => setShowLeaderboard(false)} />
      )}

      {showOnlineRoom && (
        <OnlineRoomModal
          onStartRoomMatch={handleLaunchOnlineRoom}
          onClose={() => setShowOnlineRoom(false)}
        />
      )}

      {showTechTree && (
        <TechTreeModal onClose={() => setShowTechTree(false)} />
      )}

      {profileHubTab !== null && (
        <ProfileHubModal
          initialTab={profileHubTab}
          onClose={() => setProfileHubTab(null)}
        />
      )}

      {showAdmin && (
        <AdminDashboardModal
          onAnnouncementChanged={reloadAnnouncement}
          onClose={() => setShowAdmin(false)}
        />
      )}

      {showQuiz && hud.pendingBossQuizEnemyId === null && (
        <QuizModal
          onComplete={handleQuizComplete}
          onClose={() => setShowQuiz(false)}
        />
      )}

      {screen === 'game' && hud.pendingBossQuizEnemyId !== null && (
        <QuizModal
          key={hud.pendingBossQuizEnemyId}
          mode="boss"
          onComplete={(isCorrect) => handleBossQuizComplete(isCorrect)}
          onClose={() => {}}
        />
      )}

      <PortraitLockOverlay />
    </>
  );
}

export default App;
