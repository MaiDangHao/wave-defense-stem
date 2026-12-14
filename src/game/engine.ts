import {
  ENEMY_DEFINITIONS,
  computeMemoryTier,
  getMemoryDamageBonus,
  getMemoryFireRateBonus,
} from '../data/enemies';
import {
  getMapById,
  getPathMetrics,
  isPlacementValid,
  samplePathPosition,
  type MapId,
} from '../data/map';
import {
  TOWER_DEFINITIONS,
  getCounterMultiplier,
  getTowerStats,
} from '../data/towers';
import { computeTechBonuses, type TechBonuses } from '../data/techTree';
import { WAVES } from '../data/waves';
import {
  clamp,
  degToRad,
  dist,
  evalTrajectoryPoint,
  normalizeAngleDeg,
  pointInCircle,
  pointInSector,
  radToDeg,
  snapToHalfGrid,
} from './math';
import type {
  ActiveSpellType,
  Enemy,
  EnemyType,
  GameMode,
  GameState,
  MemoryCategory,
  Projectile,
  ScheduledSpawn,
  StemMission,
  Tower,
  TowerType,
  Vec2,
  WaveDefinition,
} from './types';

export function createWaveMission(waveNumber: number): StemMission {
  if (waveNumber === 1) {
    return {
      id: 'm_w1',
      waveNumber: 1,
      subject: 'Sinh + Toán',
      title: 'Dùng Đại thực bào (Hình tròn) hạ 5 Vi khuẩn',
      learningGoal: 'Hiểu miền hình tròn (x−a)²+(y−b)² ≤ R² & cơ chế thực bào.',
      progress: 0,
      target: 5,
      rewardAtp: 35,
      completed: false,
    };
  }
  if (waveNumber === 2) {
    return {
      id: 'm_w2',
      waveNumber: 2,
      subject: 'Sinh + Toán',
      title: 'Dùng Tế bào B trung hòa 3 Độc tố',
      learningGoal: 'Căn chỉnh quỹ đạo hàm số (góc α, độ cong k) để trung hòa độc tố.',
      progress: 0,
      target: 3,
      rewardAtp: 40,
      completed: false,
    };
  }
  if (waveNumber === 3) {
    return {
      id: 'm_w3',
      waveNumber: 3,
      subject: 'Sinh + Toán',
      title: 'Dùng Tế bào T (Hình quạt) hạ 4 Virus',
      learningGoal: 'Xoay góc hướng α của hình quạt để chặn đứng Virus nhân bản.',
      progress: 0,
      target: 4,
      rewardAtp: 45,
      completed: false,
    };
  }
  if (waveNumber === 4) {
    return {
      id: 'm_w4',
      waveNumber: 4,
      subject: 'Sinh + Toán',
      title: 'Gây 10 đòn lên mục tiêu dính cờ Kháng thể',
      learningGoal: 'Phối hợp miền giao nhau hình học + Opsonin hóa (+25% sát thương).',
      progress: 0,
      target: 10,
      rewardAtp: 50,
      completed: false,
    };
  }
  return {
    id: `m_w${waveNumber}`,
    waveNumber,
    subject: 'Toán Oxy',
    title: 'Bố trí phòng thủ ở ít nhất 3 góc phần tư Oxy',
    learningGoal: 'Vận dụng tọa độ âm/dương trên 4 góc phần tư để bao phủ toàn mạch.',
    progress: 0,
    target: 3,
    rewardAtp: 55,
    completed: false,
  };
}

export function computeMatchScore(state: GameState): number {
  const map = getMapById(state.mapId);
  const bioScore =
    state.stats.totalKills * 12 +
    state.stats.toxinsNeutralized * 35 +
    state.stats.virusesInterrupted * 40 +
    (state.memory.bacteria.tier + state.memory.virus.tier + state.memory.toxin.tier) * 60;
  const mathScore =
    state.stats.quadrantsUsed.length * 90 +
    state.stats.missionsCompleted * 150 +
    state.stats.quizzesCorrectThisMatch * 120;
  const survivalScore = state.hp * 25 + state.waveIndex * 110;
  return Math.round((bioScore + mathScore + survivalScore) * map.scoreMultiplier);
}

export const SPELL_CONFIG: Record<
  ActiveSpellType,
  { name: string; cooldown: number; radius: number; key: string }
> = {
  antibody_storm: {
    name: 'Bão Kháng Thể',
    cooldown: 22,
    radius: 2.6,
    key: '1',
  },
  reinforcements: {
    name: 'Tiếp Viện Bạch Cầu',
    cooldown: 16,
    radius: 1.2,
    key: '2',
  },
};

export function computeStarRating(hp: number, maxHp: number): 1 | 2 | 3 {
  const ratio = hp / Math.max(1, maxHp);
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

let idCounter = 1;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${idCounter}`;
}

const BOSS_RUSH_WAVES: WaveDefinition[] = [
  {
    waveNumber: 1,
    title: 'Đột kích Tinh nhuệ I',
    subtitle: 'Siêu mầm bệnh xuất hiện sớm kèm Virus nhân bản nhanh',
    clearBonusAtp: 150,
    groups: [
      { enemyType: 'virus', count: 8, interval: 0.85, startDelay: 0.3 },
      { enemyType: 'boss', count: 1, interval: 1, startDelay: 2.0 },
      { enemyType: 'toxin', count: 6, interval: 1.2, startDelay: 3.5 },
    ],
  },
  {
    waveNumber: 2,
    title: 'Đột kích Tinh nhuệ II',
    subtitle: 'Bầy Độc tố dày đặc bảo kê Boss — nhớ phủ kháng thể từ Tế bào B',
    clearBonusAtp: 180,
    groups: [
      { enemyType: 'toxin', count: 10, interval: 0.9, startDelay: 0.3 },
      { enemyType: 'boss', count: 1, interval: 1, startDelay: 2.5 },
      { enemyType: 'bacteria', count: 14, interval: 0.65, startDelay: 3.0 },
    ],
  },
  {
    waveNumber: 3,
    title: 'Song Trùng Siêu Mầm Bệnh',
    subtitle: 'Hai Boss tiến công liên tiếp — dồn hỏa lực tại miền giao nhau Oxy!',
    clearBonusAtp: 220,
    groups: [
      { enemyType: 'boss', count: 2, interval: 6.5, startDelay: 1.0 },
      { enemyType: 'virus', count: 12, interval: 0.75, startDelay: 2.0 },
      { enemyType: 'toxin', count: 8, interval: 1.1, startDelay: 4.5 },
    ],
  },
  {
    waveNumber: 4,
    title: 'Đại Dịch Cuối Cùng',
    subtitle: 'Tổng lực toàn bộ mầm bệnh & 2 Boss — thử thách tối thượng!',
    clearBonusAtp: 300,
    groups: [
      { enemyType: 'bacteria', count: 14, interval: 0.6, startDelay: 0.3 },
      { enemyType: 'boss', count: 2, interval: 5.5, startDelay: 1.8 },
      { enemyType: 'toxin', count: 10, interval: 1.0, startDelay: 2.5 },
      { enemyType: 'virus', count: 14, interval: 0.7, startDelay: 4.0 },
    ],
  },
];

export function getWaveDefinition(mode: GameMode, waveIndex: number): WaveDefinition {
  if (mode === 'boss_rush') {
    return BOSS_RUSH_WAVES[Math.min(waveIndex, BOSS_RUSH_WAVES.length - 1)];
  }
  if (waveIndex < WAVES.length) {
    return WAVES[waveIndex];
  }
  // Endless procedural wave for waveIndex >= 6
  const waveNumber = waveIndex + 1;
  const extra = waveNumber - WAVES.length;
  const hasBoss = waveNumber % 3 === 0;
  return {
    waveNumber,
    title: hasBoss ? `Vô Tận — Biến Thể Boss #${Math.floor(waveNumber / 3)}` : `Vô Tận — Đợt ${waveNumber}`,
    subtitle: 'Độ khó tăng tiến liên tục — tối ưu nâng cấp Lv.3 và Trí nhớ miễn dịch!',
    clearBonusAtp: 130 + extra * 25,
    groups: [
      { enemyType: 'bacteria', count: 10 + extra * 2, interval: Math.max(0.45, 0.75 - extra * 0.03), startDelay: 0.3 },
      { enemyType: 'toxin', count: 6 + extra, interval: Math.max(0.75, 1.15 - extra * 0.04), startDelay: 1.8 },
      { enemyType: 'virus', count: 8 + extra * 2, interval: Math.max(0.55, 0.9 - extra * 0.03), startDelay: 3.0 },
      ...(hasBoss ? [{ enemyType: 'boss' as const, count: Math.min(3, 1 + Math.floor(extra / 4)), interval: 6.0, startDelay: 2.4 }] : []),
    ],
  };
}

export function createInitialGameState(
  mode: GameMode = 'campaign',
  mapId: MapId = 'bloodstream',
  techBonuses: TechBonuses = computeTechBonuses(undefined)
): GameState {
  const map = getMapById(mapId);
  const startAtp =
    (mode === 'boss_rush' ? 420 : 220) +
    map.bonusAtpStart +
    techBonuses.bonusStartAtp;
  const maxHp = 20 + techBonuses.fortressBonusHp;
  const heroMaxHp = 450 + techBonuses.heroBonusHp;
  const totalWaves = mode === 'campaign' ? WAVES.length : mode === 'boss_rush' ? BOSS_RUSH_WAVES.length : null;
  return {
    mode,
    mapId,
    phase: 'MENU',
    waveIndex: 0,
    totalWaves,
    quizUsedThisWave: false,
    atp: startAtp,
    hp: maxHp,
    maxHp,
    speedMultiplier: 1,
    paused: false,
    academicMode: true,
    towers: [],
    enemies: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    spawnQueue: [],
    waveElapsed: 0,
    memory: {
      bacteria: { kills: 0, tier: 0 },
      virus: { kills: 0, tier: 0 },
      toxin: { kills: 0, tier: 0 },
    },
    stats: {
      totalKills: 0,
      killsByType: { bacteria: 0, virus: 0, toxin: 0, boss: 0 },
      towersBuilt: 0,
      totalDamageDealt: 0,
      damageBySource: {
        macrophage: 0,
        bcell: 0,
        tcell: 0,
        hero: 0,
        spells: 0,
      },
      virusesInterrupted: 0,
      toxinsNeutralized: 0,
      opsonizedHits: 0,
      quadrantsUsed: [],
      missionsCompleted: 0,
      quizzesCorrectThisMatch: 0,
    },
    currentMission: createWaveMission(1),
    selectedTowerId: null,
    placingTowerType: null,
    activeSpellTargeting: null,
    spellCooldowns: {
      antibody_storm: 0,
      reinforcements: 0,
    },
    allies: [],
    hero: {
      pos: { x: 2.5, y: 0.5 },
      targetPos: null,
      hp: heroMaxHp,
      maxHp: heroMaxHp,
      atk: 42,
      speed: 4.4,
      pose: 'idle',
      attackCooldown: 0,
      skillCooldown: 0,
      skillAnimTimer: 0,
      respawnTimer: 0,
      selected: false,
    },
    shockwaves: [],
    hoverWorldPos: null,
    placementValid: false,
    lastWaveSummaryNumber: null,
    pendingBossQuizEnemyId: null,
    soundEvents: [],
    techBonuses: { ...techBonuses },
  };
}

export function startNewGame(
  state: GameState,
  mode: GameMode = state.mode,
  mapId: MapId = state.mapId,
  techBonuses: TechBonuses = state.techBonuses
): void {
  const prevAcademic = state.academicMode;
  const fresh = createInitialGameState(mode, mapId, techBonuses);
  Object.assign(state, fresh);
  state.academicMode = prevAcademic;
  state.phase = 'PREP';
}

export function repairFortress(state: GameState): boolean {
  if (state.phase !== 'PREP' && state.phase !== 'WAVE') return false;
  if (state.hp >= state.maxHp) return false;
  const cost = state.techBonuses.repairCost;
  if (state.atp < cost) return false;

  const healAmount = Math.min(3, state.maxHp - state.hp);
  state.atp -= cost;
  state.hp += healAmount;
  const fortPos = getMapById(state.mapId).fortressPos;
  spawnBurst(state, fortPos, '#4ade80', 18);
  state.floatingTexts.push({
    pos: { x: fortPos.x, y: fortPos.y + 0.6 },
    text: `+${healAmount} HP Thành Trì!`,
    color: '#4ade80',
    life: 1.2,
    maxLife: 1.2,
  });
  state.soundEvents.push({ type: 'upgrade' });
  return true;
}

export function claimQuizReward(
  state: GameState,
  isCorrect: boolean,
  rewardAmount = 45
): number {
  state.quizUsedThisWave = true;
  if (!isCorrect) return 0;
  state.atp += rewardAmount;
  state.stats.quizzesCorrectThisMatch += 1;
  return rewardAmount;
}

export function resolveBossQuiz(
  state: GameState,
  isCorrect: boolean
): { bossDefeated: boolean } {
  const targetId = state.pendingBossQuizEnemyId;
  state.pendingBossQuizEnemyId = null;
  state.paused = false;

  const boss =
    (targetId ? state.enemies.find((e) => e.id === targetId) : undefined) ??
    state.enemies.find((e) => e.type === 'boss');

  if (!boss) {
    return { bossDefeated: false };
  }

  if (isCorrect) {
    const lethalDmg = Math.max(1, Math.round(boss.hp));
    boss.hp = 0;
    state.stats.totalDamageDealt += lethalDmg;
    state.stats.damageBySource.spells += lethalDmg;
    state.stats.quizzesCorrectThisMatch += 1;
    state.shockwaves.push({
      id: nextId('sw'),
      pos: { ...boss.pos },
      radius: 0.3,
      maxRadius: 3.4,
      color: '#fde047',
      life: 0.65,
      maxLife: 0.65,
    });
    spawnBurst(state, boss.pos, '#38bdf8', 28);
    spawnBurst(state, boss.pos, '#fde047', 20);
    state.floatingTexts.push({
      pos: { x: boss.pos.x, y: boss.pos.y + 0.7 },
      text: '⚡ TRI THỨC TIÊU DIỆT BOSS!',
      color: '#fde047',
      life: 1.8,
      maxLife: 1.8,
    });
    handleEnemyDeath(state, boss, null);
    return { bossDefeated: true };
  }

  // Wrong answer or skipped: Boss mutates, heals to FULL HP & powers up!
  boss.maxHp = Math.round(boss.maxHp * 1.35);
  boss.hp = boss.maxHp;
  boss.speed = Number((boss.speed * 1.2).toFixed(2));
  boss.fortressDamage += 2;
  state.shockwaves.push({
    id: nextId('sw'),
    pos: { ...boss.pos },
    radius: 0.3,
    maxRadius: 3.0,
    color: '#ef4444',
    life: 0.65,
    maxLife: 0.65,
  });
  spawnBurst(state, boss.pos, '#ef4444', 24);
  state.soundEvents.push({ type: 'fortress_hit' });
  state.floatingTexts.push({
    pos: { x: boss.pos.x, y: boss.pos.y + 0.7 },
    text: '🔥 BOSS ĐỘT BIẾN! +35% HP & FULL MÁU!',
    color: '#fb7185',
    life: 2.0,
    maxLife: 2.0,
  });
  return { bossDefeated: false };
}

function advanceMission(state: GameState, amount = 1): void {
  const m = state.currentMission;
  if (m.completed) return;
  m.progress = Math.min(m.target, m.progress + amount);
  if (m.progress >= m.target) {
    m.completed = true;
    state.atp += m.rewardAtp;
    state.stats.missionsCompleted += 1;
    state.soundEvents.push({ type: 'memory_up' });
    state.floatingTexts.push({
      pos: { x: 0, y: 0.8 },
      text: `✓ Hoàn thành STEM! +${m.rewardAtp} ATP`,
      color: '#4ade80',
      life: 1.8,
      maxLife: 1.8,
    });
  }
}

function getQuadrant(pt: Vec2): number {
  if (pt.x >= 0 && pt.y >= 0) return 1;
  if (pt.x < 0 && pt.y >= 0) return 2;
  if (pt.x < 0 && pt.y < 0) return 3;
  return 4;
}

export function setHoverWorldPos(state: GameState, rawPos: Vec2 | null): void {
  if (!rawPos) {
    state.hoverWorldPos = null;
    state.placementValid = false;
    return;
  }
  const snapped = snapToHalfGrid(rawPos);
  state.hoverWorldPos = snapped;
  state.placementValid = state.placingTowerType
    ? isPlacementValid(snapped, state.towers, state.mapId)
    : false;
}

export function selectTowerToPlace(state: GameState, type: TowerType | null): void {
  state.placingTowerType = type;
  if (type) {
    state.selectedTowerId = null;
    state.activeSpellTargeting = null;
    state.hero.selected = false;
  }
  if (state.hoverWorldPos && type) {
    state.placementValid = isPlacementValid(state.hoverWorldPos, state.towers, state.mapId);
  } else {
    state.placementValid = false;
  }
}

export function toggleHeroSelected(state: GameState, selected?: boolean): void {
  if (state.hero.respawnTimer > 0) {
    state.hero.selected = false;
    return;
  }
  const next = selected ?? !state.hero.selected;
  state.hero.selected = next;
  if (next) {
    state.placingTowerType = null;
    state.activeSpellTargeting = null;
    state.selectedTowerId = null;
  }
}

export function commandHeroMove(state: GameState, worldPos: Vec2): boolean {
  if (state.hero.respawnTimer > 0) return false;
  state.hero.targetPos = {
    x: clamp(worldPos.x, -9.4, 9.4),
    y: clamp(worldPos.y, -5.4, 5.4),
  };
  state.hero.selected = false;
  state.shockwaves.push({
    id: nextId('sw'),
    pos: { ...state.hero.targetPos },
    radius: 0.1,
    maxRadius: 0.75,
    color: '#f43f5e',
    life: 0.32,
    maxLife: 0.32,
  });
  state.soundEvents.push({ type: 'place' });
  return true;
}

export function selectSpellToCast(
  state: GameState,
  spell: ActiveSpellType | null
): void {
  if (spell && state.spellCooldowns[spell] > 0) return;
  state.activeSpellTargeting = spell;
  if (spell) {
    state.placingTowerType = null;
    state.selectedTowerId = null;
    state.hero.selected = false;
  }
}

export function castSpellAt(state: GameState, worldPos: Vec2): boolean {
  const spell = state.activeSpellTargeting;
  if (!spell) return false;
  if (state.spellCooldowns[spell] > 0) return false;

  const cfg = SPELL_CONFIG[spell];
  state.spellCooldowns[spell] = cfg.cooldown;
  state.activeSpellTargeting = null;

  if (spell === 'antibody_storm') {
    // Kingdom Rush "Rain of Fire" equivalent: AoE Antibody Storm at (x, y)
    state.shockwaves.push({
      id: nextId('sw'),
      pos: { ...worldPos },
      radius: 0.2,
      maxRadius: cfg.radius,
      color: '#38bdf8',
      life: 0.55,
      maxLife: 0.55,
    });
    spawnBurst(state, worldPos, '#38bdf8', 24);
    spawnBurst(state, worldPos, '#fde047', 12);
    state.soundEvents.push({ type: 'kill', isBoss: true });

    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const enemy = state.enemies[i];
      if (!pointInCircle(enemy.pos, worldPos, cfg.radius)) continue;

      const dmg = Math.round(135 * (enemy.opsonizedTimer > 0 ? 1.25 : 1));
      enemy.hp -= dmg;
      enemy.hitFlashTimer = 0.16;
      enemy.opsonizedTimer = Math.max(enemy.opsonizedTimer, 5.0);
      if (enemy.type === 'toxin') {
        state.stats.toxinsNeutralized += 1;
      }
      state.stats.totalDamageDealt += dmg;
      state.stats.damageBySource.spells += dmg;
      state.floatingTexts.push({
        pos: { x: enemy.pos.x, y: enemy.pos.y + 0.45 },
        text: `${dmg}!`,
        color: '#38bdf8',
        life: 0.85,
        maxLife: 0.85,
      });

      if (enemy.hp <= 0) {
        handleEnemyDeath(state, enemy, null);
      }
    }
    return true;
  }

  // Kingdom Rush "Reinforcements" equivalent: summon 2 White Blood Cell blockers
  const offsets: Vec2[] = [
    { x: -0.38, y: 0.12 },
    { x: 0.38, y: -0.12 },
  ];
  for (const off of offsets) {
    const pos = { x: worldPos.x + off.x, y: worldPos.y + off.y };
    state.allies.push({
      id: nextId('al'),
      pos,
      hp: 170,
      maxHp: 170,
      life: 11,
      maxLife: 11,
      attackCooldown: 0,
      damage: 20,
      inCombat: false,
    });
    spawnBurst(state, pos, '#e0f2fe', 10);
  }
  state.shockwaves.push({
    id: nextId('sw'),
    pos: { ...worldPos },
    radius: 0.15,
    maxRadius: 1.35,
    color: '#4ade80',
    life: 0.4,
    maxLife: 0.4,
  });
  state.soundEvents.push({ type: 'place' });
  return true;
}

export function placeTowerAt(state: GameState, rawPos: Vec2): boolean {
  if (!state.placingTowerType) return false;
  if (state.phase !== 'PREP' && state.phase !== 'WAVE') return false;

  const pos = snapToHalfGrid(rawPos);
  const def = TOWER_DEFINITIONS[state.placingTowerType];
  const cost = def.levels[0].cost;
  if (state.atp < cost) return false;
  if (!isPlacementValid(pos, state.towers, state.mapId)) return false;

  // Smart default aim angle pointing toward nearest path waypoint / segment
  const defaultAim = suggestAimAngle(pos, state.mapId);

  const tower: Tower = {
    id: nextId('tw'),
    type: state.placingTowerType,
    pos,
    level: 1,
    aimAngleDeg: defaultAim,
    curvature: 0,
    cooldown: 0,
    totalInvestedAtp: cost,
    kills: 0,
    totalDamage: 0,
    lastTargetPos: null,
    lastTargetDist: null,
    toxinDebuffTimer: 0,
    pulseTimer: 0.25,
  };

  state.atp -= cost;
  state.towers.push(tower);
  state.stats.towersBuilt += 1;
  const q = getQuadrant(pos);
  if (!state.stats.quadrantsUsed.includes(q)) {
    state.stats.quadrantsUsed.push(q);
    if (state.currentMission.waveNumber >= 5) {
      state.currentMission.progress = Math.min(
        state.currentMission.target,
        state.stats.quadrantsUsed.length
      );
      if (
        !state.currentMission.completed &&
        state.currentMission.progress >= state.currentMission.target
      ) {
        advanceMission(state, 0);
      }
    }
  }
  state.selectedTowerId = tower.id;
  state.placingTowerType = null;
  state.placementValid = false;
  spawnBurst(state, pos, def.color, 10);
  state.soundEvents.push({ type: 'place' });
  return true;
}

function suggestAimAngle(pos: Vec2, mapId: MapId): number {
  const map = getMapById(mapId);
  let bestWp = map.waypoints[1];
  let bestDist = Infinity;
  for (const wp of map.waypoints) {
    const d = dist(pos, wp);
    if (d < bestDist) {
      bestDist = d;
      bestWp = wp;
    }
  }
  const angle = radToDeg(Math.atan2(bestWp.y - pos.y, bestWp.x - pos.x));
  return Math.round(normalizeAngleDeg(angle) / 5) * 5;
}

export function selectTowerAt(state: GameState, worldPos: Vec2): Tower | null {
  let closest: Tower | null = null;
  let closestDist = 0.72;
  for (const tower of state.towers) {
    const d = dist(worldPos, tower.pos);
    if (d < closestDist) {
      closestDist = d;
      closest = tower;
    }
  }
  state.selectedTowerId = closest ? closest.id : null;
  if (closest) {
    state.placingTowerType = null;
  }
  return closest;
}

export function updateTowerAim(state: GameState, towerId: string, aimAngleDeg: number): void {
  const tower = state.towers.find((t) => t.id === towerId);
  if (!tower) return;
  tower.aimAngleDeg = normalizeAngleDeg(aimAngleDeg);
}

export function updateTowerCurvature(state: GameState, towerId: string, curvature: number): void {
  const tower = state.towers.find((t) => t.id === towerId);
  if (!tower || tower.type !== 'bcell') return;
  tower.curvature = clamp(curvature, -0.25, 0.25);
}

export function upgradeTower(state: GameState, towerId: string): boolean {
  const tower = state.towers.find((t) => t.id === towerId);
  if (!tower || tower.level >= 3) return false;
  const nextLevel = (tower.level + 1) as 2 | 3;
  const upgradeCost = getTowerStats(tower.type, nextLevel).cost;
  if (state.atp < upgradeCost) return false;

  state.atp -= upgradeCost;
  tower.level = nextLevel;
  tower.totalInvestedAtp += upgradeCost;
  tower.pulseTimer = 0.35;
  spawnBurst(state, tower.pos, '#fde047', 14);
  state.floatingTexts.push({
    pos: { x: tower.pos.x, y: tower.pos.y + 0.55 },
    text: `Lv.${nextLevel}!`,
    color: '#fde047',
    life: 0.9,
    maxLife: 0.9,
  });
  state.soundEvents.push({ type: 'upgrade' });
  return true;
}

export function sellTower(state: GameState, towerId: string): number {
  const idx = state.towers.findIndex((t) => t.id === towerId);
  if (idx === -1) return 0;
  const tower = state.towers[idx];
  const refund = Math.round(tower.totalInvestedAtp * 0.7);
  state.atp += refund;
  state.towers.splice(idx, 1);
  if (state.selectedTowerId === towerId) {
    state.selectedTowerId = null;
  }
  state.floatingTexts.push({
    pos: { x: tower.pos.x, y: tower.pos.y + 0.3 },
    text: `+${refund} ATP`,
    color: '#34d399',
    life: 0.9,
    maxLife: 0.9,
  });
  state.soundEvents.push({ type: 'sell' });
  return refund;
}

export function startNextWave(state: GameState): boolean {
  if (state.phase !== 'PREP') return false;
  if (state.totalWaves !== null && state.waveIndex >= state.totalWaves) return false;
  const waveDef = getWaveDefinition(state.mode, state.waveIndex);

  const queue: ScheduledSpawn[] = [];
  for (const group of waveDef.groups) {
    for (let i = 0; i < group.count; i++) {
      queue.push({
        time: group.startDelay + i * group.interval,
        enemyType: group.enemyType,
      });
    }
  }
  // Zone specialty reinforcements for Khu 2 (extra Virus) & Khu 3 (extra Toxin)
  const activeMap = getMapById(state.mapId);
  if (activeMap.specialty === 'virus' && state.waveIndex >= 1) {
    for (let i = 0; i < 3; i++) {
      queue.push({ time: 1.5 + i * 1.4, enemyType: 'virus' });
    }
  } else if (activeMap.specialty === 'toxin' && state.waveIndex >= 1) {
    for (let i = 0; i < 3; i++) {
      queue.push({ time: 1.8 + i * 1.5, enemyType: 'toxin' });
    }
  }
  queue.sort((a, b) => a.time - b.time);

  state.spawnQueue = queue;
  state.waveElapsed = 0;
  state.phase = 'WAVE';
  state.paused = false;
  state.placingTowerType = null;
  state.soundEvents.push({ type: 'wave_start' });
  return true;
}

export function closeWaveSummary(state: GameState): void {
  if (state.phase !== 'WAVE_SUMMARY') return;
  if (state.totalWaves !== null && state.waveIndex >= state.totalWaves) {
    state.phase = 'VICTORY';
    state.soundEvents.push({ type: 'victory' });
  } else {
    state.quizUsedThisWave = false;
    state.currentMission = createWaveMission(state.waveIndex + 1);
    if (state.currentMission.waveNumber >= 5) {
      state.currentMission.progress = Math.min(
        state.currentMission.target,
        state.stats.quadrantsUsed.length
      );
    }
    state.phase = 'PREP';
  }
}

export function stepGame(state: GameState, rawDt: number): void {
  const clampedDt = Math.min(rawDt, 0.05);

  // Animate visual particles/texts even during PREP
  updateVisualEffects(state, clampedDt);

  if (state.phase !== 'WAVE' || state.paused) {
    return;
  }

  const dt = clampedDt * state.speedMultiplier;
  state.waveElapsed += dt;

  // Tick spell cooldowns
  if (state.spellCooldowns.antibody_storm > 0) {
    state.spellCooldowns.antibody_storm = Math.max(
      0,
      state.spellCooldowns.antibody_storm - dt
    );
  }
  if (state.spellCooldowns.reinforcements > 0) {
    state.spellCooldowns.reinforcements = Math.max(
      0,
      state.spellCooldowns.reinforcements - dt
    );
  }

  // 1. Process wave spawn queue
  while (
    state.spawnQueue.length > 0 &&
    state.spawnQueue[0].time <= state.waveElapsed
  ) {
    const next = state.spawnQueue.shift()!;
    spawnEnemy(state, next.enemyType, 0, false);
  }

  // 1b. Update Hero T-Cyto & summoned White Blood Cell blockers
  updateHero(state, dt);
  updateAllies(state, dt);

  // 2. Update enemies (movement, blocking, toxin aura, virus replication, boss ability)
  updateEnemies(state, dt);

  // 3. Update towers (cooldown, target acquisition, firing)
  updateTowers(state, dt);

  // 4. Update projectiles & collisions
  updateProjectiles(state, dt);

  // 5. Check defeat
  if (state.hp <= 0) {
    state.hp = 0;
    state.phase = 'DEFEAT';
    state.soundEvents.push({ type: 'defeat' });
    return;
  }

  // 6. Check wave completion
  if (state.spawnQueue.length === 0 && state.enemies.length === 0) {
    const clearedWave = getWaveDefinition(state.mode, state.waveIndex);
    state.atp += clearedWave.clearBonusAtp;
    state.lastWaveSummaryNumber = clearedWave.waveNumber;
    state.waveIndex += 1;
    state.projectiles = [];
    state.allies = [];
    state.activeSpellTargeting = null;
    for (const tower of state.towers) {
      tower.lastTargetPos = null;
      tower.lastTargetDist = null;
    }
    state.phase = 'WAVE_SUMMARY';
  }
}

function spawnEnemy(
  state: GameState,
  type: EnemyType,
  startDistance: number,
  isClone: boolean
): void {
  const def = ENEMY_DEFINITIONS[type];
  const activeMap = getMapById(state.mapId);
  // Scale HP by wave number AND zone difficulty multiplier
  const waveScale = (1 + state.waveIndex * 0.14) * activeMap.hpMultiplier;
  const maxHp = Math.round(def.maxHp * waveScale * (isClone ? 0.45 : 1));
  const pos = samplePathPosition(startDistance, state.mapId);

  const enemyId = nextId('en');
  state.enemies.push({
    id: enemyId,
    type,
    pos,
    hp: maxHp,
    maxHp,
    speed: def.speed * activeMap.speedMultiplier * (isClone ? 1.08 : 1),
    pathDistance: startDistance,
    radius: def.radius * (isClone ? 0.78 : 1),
    rewardAtp: isClone ? Math.max(5, Math.round(def.rewardAtp * 0.4)) : def.rewardAtp,
    fortressDamage: isClone ? 1 : def.fortressDamage,
    slowTimer: 0,
    slowFactor: 0,
    opsonizedTimer: 0,
    replicateTimer: type === 'virus' && !isClone ? 5.2 : 999,
    bossAbilityTimer: type === 'boss' ? 4.8 : 999,
    isClone,
    hitFlashTimer: 0,
  });

  // Every time a Boss spawns, trigger a mandatory STEM Boss Quiz & pause the battlefield
  if (type === 'boss') {
    state.pendingBossQuizEnemyId = enemyId;
    state.paused = true;
    state.soundEvents.push({ type: 'wave_start' });
    state.floatingTexts.push({
      pos: { x: pos.x, y: pos.y + 0.8 },
      text: '⚠ THỬ THÁCH BOSS STEM!',
      color: '#fb7185',
      life: 1.8,
      maxLife: 1.8,
    });
  }
}

function updateHero(state: GameState, dt: number): void {
  const hero = state.hero;

  if (hero.respawnTimer > 0) {
    hero.respawnTimer = Math.max(0, hero.respawnTimer - dt);
    hero.pose = 'idle';
    if (hero.respawnTimer === 0) {
      const fort = getMapById(state.mapId).fortressPos;
      hero.hp = hero.maxHp;
      hero.pos = { x: fort.x - 1.2, y: fort.y };
      hero.targetPos = null;
      spawnBurst(state, hero.pos, '#f43f5e', 16);
    }
    return;
  }

  if (hero.attackCooldown > 0) {
    hero.attackCooldown = Math.max(0, hero.attackCooldown - dt);
  }
  if (hero.skillCooldown > 0) {
    hero.skillCooldown = Math.max(0, hero.skillCooldown - dt);
  }
  if (hero.skillAnimTimer > 0) {
    hero.skillAnimTimer = Math.max(0, hero.skillAnimTimer - dt);
  }

  // Move toward player-commanded rally point
  if (hero.targetPos) {
    const d = dist(hero.pos, hero.targetPos);
    const step = hero.speed * dt;
    if (d <= step + 0.05) {
      hero.pos = { ...hero.targetPos };
      hero.targetPos = null;
      hero.pose = hero.skillAnimTimer > 0 ? 'skill' : 'idle';
    } else {
      hero.pos.x += ((hero.targetPos.x - hero.pos.x) / d) * step;
      hero.pos.y += ((hero.targetPos.y - hero.pos.y) / d) * step;
      hero.pose = 'move';
      return;
    }
  }

  // Look for nearby enemies
  const nearby = state.enemies.filter((e) => dist(hero.pos, e.pos) <= 2.35);
  if (nearby.length === 0) {
    // Out-of-combat regeneration (Kingdom Rush style)
    hero.hp = Math.min(hero.maxHp, hero.hp + 24 * dt);
    hero.pose = hero.skillAnimTimer > 0 ? 'skill' : 'idle';
    return;
  }

  // Cast Special Skill: "Sóng Diệt Virus" (AoE golden wave)
  if (hero.skillCooldown <= 0 && nearby.length >= 1) {
    hero.skillCooldown = Math.max(4.5, 8.5 - state.techBonuses.heroSkillCdReduction);
    hero.skillAnimTimer = 0.75;
    hero.pose = 'skill';
    state.shockwaves.push({
      id: nextId('sw'),
      pos: { ...hero.pos },
      radius: 0.25,
      maxRadius: 2.5,
      color: '#f43f5e',
      life: 0.5,
      maxLife: 0.5,
    });
    spawnBurst(state, hero.pos, '#f43f5e', 18);
    state.soundEvents.push({ type: 'upgrade' });

    for (const enemy of nearby) {
      const bonus = enemy.type === 'virus' ? 1.55 : 1.0;
      const dmg = Math.round(92 * bonus);
      enemy.hp -= dmg;
      enemy.hitFlashTimer = 0.14;
      state.stats.totalDamageDealt += dmg;
      state.stats.damageBySource.hero += dmg;
      if (enemy.hp <= 0) {
        handleEnemyDeath(state, enemy, null);
      }
    }
    return;
  }

  // Melee strike closest enemy
  const meleeTarget = state.enemies.find((e) => dist(hero.pos, e.pos) <= 1.25);
  if (meleeTarget && hero.attackCooldown <= 0) {
    hero.attackCooldown = 0.72;
    hero.skillAnimTimer = Math.max(hero.skillAnimTimer, 0.22);
    meleeTarget.hp -= hero.atk;
    meleeTarget.hitFlashTimer = 0.1;
    state.stats.totalDamageDealt += hero.atk;
    state.stats.damageBySource.hero += hero.atk;
    spawnBurst(state, meleeTarget.pos, '#fb7185', 6);
    state.soundEvents.push({ type: 'hit', isCounter: true });
    if (meleeTarget.hp <= 0) {
      handleEnemyDeath(state, meleeTarget, null);
    }
  }

  hero.pose = hero.skillAnimTimer > 0 ? 'skill' : 'idle';
}

function updateAllies(state: GameState, dt: number): void {
  for (let i = state.allies.length - 1; i >= 0; i--) {
    const ally = state.allies[i];
    ally.life -= dt;
    if (ally.attackCooldown > 0) {
      ally.attackCooldown = Math.max(0, ally.attackCooldown - dt);
    }
    if (ally.life <= 0 || ally.hp <= 0) {
      spawnBurst(state, ally.pos, '#bae6fd', 6);
      state.allies.splice(i, 1);
      continue;
    }

    const target = state.enemies.find((e) => dist(ally.pos, e.pos) <= 0.98);
    ally.inCombat = Boolean(target);

    // Melee strike nearest blocked enemy
    if (target && ally.attackCooldown <= 0) {
      ally.attackCooldown = 0.85;
      target.hp -= ally.damage;
      target.hitFlashTimer = 0.1;
      state.stats.totalDamageDealt += ally.damage;
      state.stats.damageBySource.spells += ally.damage;
      spawnBurst(state, target.pos, '#e0f2fe', 4);
      state.soundEvents.push({ type: 'hit', isCounter: false });
      if (target.hp <= 0) {
        handleEnemyDeath(state, target, null);
      }
    }
  }
}

function updateEnemies(state: GameState, dt: number): void {
  const toSpawn: Array<{ type: EnemyType; dist: number; isClone: boolean }> = [];

  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const enemy = state.enemies[i];
    if (enemy.slowTimer > 0) enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
    if (enemy.opsonizedTimer > 0) {
      enemy.opsonizedTimer = Math.max(0, enemy.opsonizedTimer - dt);
    }
    if (enemy.hitFlashTimer > 0) {
      enemy.hitFlashTimer = Math.max(0, enemy.hitFlashTimer - dt);
    }

    // Kingdom Rush blocking: Hero or Ally blocker halts enemy advance
    const heroBlocking =
      enemy.type !== 'boss' &&
      state.hero.respawnTimer <= 0 &&
      !state.hero.targetPos &&
      dist(state.hero.pos, enemy.pos) <= 1.05;

    const blocker =
      enemy.type !== 'boss' && !heroBlocking
        ? state.allies.find((a) => dist(a.pos, enemy.pos) <= 0.88)
        : null;

    if (heroBlocking) {
      state.hero.hp -= 22 * dt;
      if (state.hero.hp <= 0) {
        state.hero.hp = 0;
        state.hero.respawnTimer = 12;
        state.hero.selected = false;
        spawnBurst(state, state.hero.pos, '#fb7185', 14);
        state.soundEvents.push({ type: 'fortress_hit' });
      }
    } else if (blocker) {
      blocker.hp -= 18 * dt;
    } else {
      const effectiveSpeed =
        enemy.speed * (enemy.slowTimer > 0 ? 1 - enemy.slowFactor : 1);
      enemy.pathDistance += effectiveSpeed * dt;
      enemy.pos = samplePathPosition(enemy.pathDistance, state.mapId);
    }

    // Toxin aura debuffs nearby towers if not neutralized by B-cell opsonization
    if (enemy.type === 'toxin' && enemy.opsonizedTimer <= 0) {
      for (const tower of state.towers) {
        if (dist(enemy.pos, tower.pos) <= 1.9) {
          tower.toxinDebuffTimer = Math.max(tower.toxinDebuffTimer, 0.35);
        }
      }
    }

    // Virus replication if not interrupted by T-cell
    if (enemy.type === 'virus' && !enemy.isClone) {
      enemy.replicateTimer -= dt;
      if (enemy.replicateTimer <= 0) {
        enemy.replicateTimer = 6.2;
        toSpawn.push({
          type: 'virus',
          dist: Math.max(0, enemy.pathDistance - 0.45),
          isClone: true,
        });
        state.floatingTexts.push({
          pos: { x: enemy.pos.x, y: enemy.pos.y + 0.4 },
          text: 'Nhân bản!',
          color: '#d8b4fe',
          life: 0.85,
          maxLife: 0.85,
        });
      }
    }

    // Boss summons virus clone or toxin periodically
    if (enemy.type === 'boss') {
      enemy.bossAbilityTimer -= dt;
      if (enemy.bossAbilityTimer <= 0) {
        enemy.bossAbilityTimer = 5.5;
        toSpawn.push({
          type: Math.random() < 0.55 ? 'virus' : 'toxin',
          dist: Math.max(0, enemy.pathDistance - 0.6),
          isClone: true,
        });
        state.floatingTexts.push({
          pos: { x: enemy.pos.x, y: enemy.pos.y + 0.65 },
          text: 'Phát tán mầm bệnh!',
          color: '#fda4af',
          life: 1.0,
          maxLife: 1.0,
        });
      }
    }

    // Reached Fortress
    const mapMetrics = getPathMetrics(state.mapId);
    const fortPos = getMapById(state.mapId).fortressPos;
    if (enemy.pathDistance >= mapMetrics.totalLength) {
      state.hp -= enemy.fortressDamage;
      state.soundEvents.push({ type: 'fortress_hit' });
      spawnBurst(state, fortPos, '#fb7185', 12);
      state.floatingTexts.push({
        pos: { x: fortPos.x, y: fortPos.y + 0.7 },
        text: `-${enemy.fortressDamage} HP`,
        color: '#fb7185',
        life: 1.0,
        maxLife: 1.0,
      });
      state.enemies.splice(i, 1);
    }
  }

  for (const s of toSpawn) {
    spawnEnemy(state, s.type, s.dist, s.isClone);
  }
}

function updateTowers(state: GameState, dt: number): void {
  for (const tower of state.towers) {
    if (tower.toxinDebuffTimer > 0) {
      tower.toxinDebuffTimer = Math.max(0, tower.toxinDebuffTimer - dt);
    }
    if (tower.cooldown > 0) {
      tower.cooldown = Math.max(0, tower.cooldown - dt);
    }

    const stats = getTowerStats(tower.type, tower.level);
    const effectiveRange = stats.range * state.techBonuses.rangeMultiplier;
    const def = TOWER_DEFINITIONS[tower.type];

    // Memory fire-rate bonus for the counter category
    const memCategory: MemoryCategory =
      tower.type === 'macrophage'
        ? 'bacteria'
        : tower.type === 'bcell'
          ? 'toxin'
          : 'virus';
    const memFireBonus = getMemoryFireRateBonus(state.memory[memCategory].tier);
    const toxinPenalty = tower.toxinDebuffTimer > 0 ? 0.75 : 1;
    const effectiveFireRate = stats.fireRate * (1 + memFireBonus) * toxinPenalty;

    if (tower.type === 'macrophage') {
      // Find enemy inside circle (x - a)^2 + (y - b)^2 <= R^2
      const target = findBestEnemy(
        state.enemies,
        (e) => pointInCircle(e.pos, tower.pos, effectiveRange),
        'bacteria'
      );
      if (target) {
        tower.lastTargetPos = { ...target.pos };
        tower.lastTargetDist = dist(tower.pos, target.pos);
        if (tower.cooldown <= 0) {
          tower.cooldown = 1 / effectiveFireRate;
          tower.pulseTimer = 0.2;
          state.soundEvents.push({ type: 'shoot', towerType: 'macrophage' });
          fireTargetedProjectile(state, tower, target, stats.damage, def.color, 9.5);
        }
      } else {
        tower.lastTargetPos = null;
        tower.lastTargetDist = null;
      }
    } else if (tower.type === 'tcell') {
      // Find enemy inside circular sector
      const target = findBestEnemy(
        state.enemies,
        (e) =>
          pointInSector(
            e.pos,
            tower.pos,
            effectiveRange,
            tower.aimAngleDeg,
            stats.sectorAngleDeg ?? 68
          ),
        'virus'
      );
      if (target) {
        tower.lastTargetPos = { ...target.pos };
        tower.lastTargetDist = dist(tower.pos, target.pos);
        if (tower.cooldown <= 0) {
          tower.cooldown = 1 / effectiveFireRate;
          tower.pulseTimer = 0.2;
          state.soundEvents.push({ type: 'shoot', towerType: 'tcell' });
          fireTargetedProjectile(state, tower, target, stats.damage, def.color, 13.5);
        }
      } else {
        tower.lastTargetPos = null;
        tower.lastTargetDist = null;
      }
    } else {
      // B-cell: fires along its configured function trajectory when any enemy is near the curve
      const nearEnemy = findEnemyNearTrajectory(
        state.enemies,
        tower.pos,
        tower.aimAngleDeg,
        tower.curvature,
        effectiveRange
      );
      if (nearEnemy) {
        tower.lastTargetPos = { ...nearEnemy.pos };
        tower.lastTargetDist = dist(tower.pos, nearEnemy.pos);
        if (tower.cooldown <= 0) {
          tower.cooldown = 1 / effectiveFireRate;
          tower.pulseTimer = 0.2;
          state.soundEvents.push({ type: 'shoot', towerType: 'bcell' });
          state.projectiles.push({
            id: nextId('pr'),
            towerId: tower.id,
            towerType: 'bcell',
            pos: { ...tower.pos },
            origin: { ...tower.pos },
            aimAngleRad: degToRad(tower.aimAngleDeg),
            curvature: tower.curvature,
            maxLength: effectiveRange,
            traveled: 0,
            speed: 10.5,
            pierceLeft: stats.pierce ?? 3,
            hitEnemyIds: [],
            damage: stats.damage,
            color: def.color,
            radius: 0.16,
            trail: [{ ...tower.pos }],
          });
        }
      } else {
        tower.lastTargetPos = null;
        tower.lastTargetDist = null;
      }
    }
  }
}

function findBestEnemy(
  enemies: Enemy[],
  predicate: (e: Enemy) => boolean,
  preferredType: EnemyType
): Enemy | null {
  let best: Enemy | null = null;
  let bestScore = -Infinity;
  for (const e of enemies) {
    if (!predicate(e)) continue;
    const typeBonus = e.type === preferredType ? 100 : e.type === 'boss' ? 50 : 0;
    const score = typeBonus + e.pathDistance;
    if (score > bestScore) {
      bestScore = score;
      best = e;
    }
  }
  return best;
}

function findEnemyNearTrajectory(
  enemies: Enemy[],
  origin: Vec2,
  aimAngleDeg: number,
  curvature: number,
  maxLength: number
): Enemy | null {
  const rad = degToRad(aimAngleDeg);
  const samples = 14;
  for (const enemy of enemies) {
    const hitTol = enemy.radius + 0.55;
    for (let i = 1; i <= samples; i++) {
      const u = (maxLength * i) / samples;
      const pt = evalTrajectoryPoint(origin, rad, curvature, u, maxLength);
      if (dist(enemy.pos, pt) <= hitTol) {
        return enemy;
      }
    }
  }
  return null;
}

function fireTargetedProjectile(
  state: GameState,
  tower: Tower,
  target: Enemy,
  damage: number,
  color: string,
  speed: number
): void {
  state.projectiles.push({
    id: nextId('pr'),
    towerId: tower.id,
    towerType: tower.type,
    pos: { ...tower.pos },
    origin: { ...tower.pos },
    aimAngleRad: 0,
    curvature: 0,
    maxLength: 0,
    traveled: 0,
    speed,
    pierceLeft: 1,
    hitEnemyIds: [],
    targetId: target.id,
    targetPos: { ...target.pos },
    damage,
    color,
    radius: 0.14,
    trail: [{ ...tower.pos }],
  });
}

function updateProjectiles(state: GameState, dt: number): void {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i];

    if (proj.towerType === 'bcell') {
      proj.traveled += proj.speed * dt;
      proj.pos = evalTrajectoryPoint(
        proj.origin,
        proj.aimAngleRad,
        proj.curvature,
        proj.traveled,
        proj.maxLength
      );
      proj.trail.push({ ...proj.pos });
      if (proj.trail.length > 10) proj.trail.shift();

      // Check hits along curve
      let exhausted = false;
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const enemy = state.enemies[j];
        if (proj.hitEnemyIds.includes(enemy.id)) continue;
        if (dist(proj.pos, enemy.pos) <= enemy.radius + proj.radius + 0.25) {
          proj.hitEnemyIds.push(enemy.id);
          applyProjectileHit(state, proj, enemy);
          proj.pierceLeft -= 1;
          if (proj.pierceLeft <= 0) {
            exhausted = true;
            break;
          }
        }
      }

      if (exhausted || proj.traveled >= proj.maxLength) {
        state.projectiles.splice(i, 1);
      }
    } else {
      // Homing projectile (Macrophage / T-cell)
      const target = state.enemies.find((e) => e.id === proj.targetId);
      const dest = target ? target.pos : proj.targetPos;
      if (!dest) {
        state.projectiles.splice(i, 1);
        continue;
      }
      proj.targetPos = { ...dest };

      const d = dist(proj.pos, dest);
      const step = proj.speed * dt;
      if (d <= step + 0.22) {
        if (target) {
          applyProjectileHit(state, proj, target);
        }
        state.projectiles.splice(i, 1);
      } else {
        const dx = (dest.x - proj.pos.x) / d;
        const dy = (dest.y - proj.pos.y) / d;
        proj.pos.x += dx * step;
        proj.pos.y += dy * step;
        proj.trail.push({ ...proj.pos });
        if (proj.trail.length > 7) proj.trail.shift();
      }
    }
  }
}

function applyProjectileHit(
  state: GameState,
  proj: Projectile,
  enemy: Enemy
): void {
  const tower = state.towers.find((t) => t.id === proj.towerId);
  const baseCounterMult = getCounterMultiplier(proj.towerType, enemy.type);
  const counterMult =
    baseCounterMult > 1.2
      ? baseCounterMult + state.techBonuses.counterDamageBonus
      : baseCounterMult;
  const opsonizeMult = enemy.opsonizedTimer > 0 ? 1.25 : 1.0;

  let memoryMult = 1.0;
  if (enemy.type === 'bacteria' || enemy.type === 'virus' || enemy.type === 'toxin') {
    memoryMult += getMemoryDamageBonus(state.memory[enemy.type].tier);
  }

  const finalDamage = Math.round(proj.damage * counterMult * opsonizeMult * memoryMult);
  enemy.hp -= finalDamage;
  enemy.hitFlashTimer = 0.1;
  state.stats.totalDamageDealt += finalDamage;
  state.stats.damageBySource[proj.towerType] += finalDamage;
  if (enemy.opsonizedTimer > 0) {
    state.stats.opsonizedHits += 1;
    if (state.currentMission.id === 'm_w4') {
      advanceMission(state, 1);
    }
  }
  if (tower) {
    tower.totalDamage += finalDamage;
  }

  // Biological special effects
  if (proj.towerType === 'macrophage') {
    const slowFactor = tower ? getTowerStats('macrophage', tower.level).slowFactor ?? 0.22 : 0.22;
    enemy.slowTimer = Math.max(enemy.slowTimer, 1.5);
    enemy.slowFactor = Math.max(enemy.slowFactor, slowFactor);
  } else if (proj.towerType === 'bcell') {
    const wasUnmarkedToxin = enemy.type === 'toxin' && enemy.opsonizedTimer <= 0;
    enemy.opsonizedTimer = 4.2 + state.techBonuses.opsonizeExtraSec;
    if (wasUnmarkedToxin) {
      state.stats.toxinsNeutralized += 1;
      if (state.currentMission.id === 'm_w2') {
        advanceMission(state, 1);
      }
    }
  } else if (proj.towerType === 'tcell' && enemy.type === 'virus' && !enemy.isClone) {
    // Interrupt replication countdown
    if (enemy.replicateTimer < 3.0) {
      state.stats.virusesInterrupted += 1;
    }
    enemy.replicateTimer = Math.min(6.2, enemy.replicateTimer + 2.4);
  }

  spawnBurst(state, enemy.pos, proj.color, 5);
  state.soundEvents.push({ type: 'hit', isCounter: counterMult > 1.2 });
  state.floatingTexts.push({
    pos: { x: enemy.pos.x, y: enemy.pos.y + 0.35 },
    text: counterMult > 1.2 ? `${finalDamage}!` : `${finalDamage}`,
    color: counterMult > 1.2 ? '#fde047' : '#e2e8f0',
    life: 0.65,
    maxLife: 0.65,
  });

  // Check enemy death
  if (enemy.hp <= 0) {
    handleEnemyDeath(state, enemy, tower ?? null);
  }
}

function handleEnemyDeath(
  state: GameState,
  enemy: Enemy,
  tower: Tower | null
): void {
  const idx = state.enemies.findIndex((e) => e.id === enemy.id);
  if (idx === -1) return;

  state.enemies.splice(idx, 1);
  state.atp += enemy.rewardAtp;
  state.stats.totalKills += 1;
  state.stats.killsByType[enemy.type] += 1;
  if (tower) {
    tower.kills += 1;
    if (
      state.currentMission.id === 'm_w1' &&
      tower.type === 'macrophage' &&
      enemy.type === 'bacteria'
    ) {
      advanceMission(state, 1);
    } else if (
      state.currentMission.id === 'm_w3' &&
      tower.type === 'tcell' &&
      enemy.type === 'virus'
    ) {
      advanceMission(state, 1);
    }
  }

  // Update Immune Memory
  if (
    enemy.type === 'bacteria' ||
    enemy.type === 'virus' ||
    enemy.type === 'toxin'
  ) {
    const entry = state.memory[enemy.type];
    const prevTier = entry.tier;
    entry.kills += 1;
    entry.tier = computeMemoryTier(entry.kills);
    if (entry.tier > prevTier) {
      state.soundEvents.push({ type: 'memory_up' });
      state.floatingTexts.push({
        pos: { x: enemy.pos.x, y: enemy.pos.y + 0.7 },
        text: `Trí nhớ ${ENEMY_DEFINITIONS[enemy.type].name} Cấp ${entry.tier}!`,
        color: '#38bdf8',
        life: 1.4,
        maxLife: 1.4,
      });
    }
  }

  state.soundEvents.push({ type: 'kill', isBoss: enemy.type === 'boss' });
  spawnBurst(state, enemy.pos, ENEMY_DEFINITIONS[enemy.type].color, 12);
}

function spawnBurst(state: GameState, pos: Vec2, color: string, count: number): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 0.8 + Math.random() * 2.4;
    state.particles.push({
      pos: { ...pos },
      vel: { x: Math.cos(angle) * spd, y: Math.sin(angle) * spd },
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
      size: 2 + Math.random() * 2.5,
      color,
    });
  }
}

function updateVisualEffects(state: GameState, dt: number): void {
  for (const tower of state.towers) {
    if (tower.pulseTimer > 0) {
      tower.pulseTimer = Math.max(0, tower.pulseTimer - dt);
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.pos.x += p.vel.x * dt;
    p.pos.y += p.vel.y * dt;
    p.vel.x *= 0.94;
    p.vel.y *= 0.94;
  }

  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.life -= dt;
    if (sw.life <= 0) {
      state.shockwaves.splice(i, 1);
      continue;
    }
    const progress = 1 - sw.life / sw.maxLife;
    sw.radius = 0.2 + (sw.maxRadius - 0.2) * progress;
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    if (ft.life <= 0) {
      state.floatingTexts.splice(i, 1);
      continue;
    }
    ft.pos.y += 0.75 * dt;
  }
}
