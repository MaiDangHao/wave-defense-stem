import type { MapId } from '../data/map';
import type { TechBonuses } from '../data/techTree';

export interface Vec2 {
  x: number;
  y: number;
}

export type GameMode = 'campaign' | 'endless' | 'boss_rush';

export type GamePhase =
  | 'MENU'
  | 'PREP'
  | 'WAVE'
  | 'WAVE_SUMMARY'
  | 'VICTORY'
  | 'DEFEAT';

export type TowerType = 'macrophage' | 'bcell' | 'tcell';

export type EnemyType = 'bacteria' | 'virus' | 'toxin' | 'boss';

export type MemoryCategory = 'bacteria' | 'virus' | 'toxin';

export interface TowerLevelStats {
  cost: number;
  damage: number;
  fireRate: number; // shots per second
  range: number; // world units (radius for circle/sector, trajectory length for bcell)
  sectorAngleDeg?: number; // for tcell
  pierce?: number; // for bcell
  slowFactor?: number; // for macrophage
}

export interface TowerDefinition {
  type: TowerType;
  name: string;
  shortName: string;
  biologyRole: string;
  mathMechanism: string;
  strongAgainst: EnemyType;
  color: string;
  accentColor: string;
  levels: [TowerLevelStats, TowerLevelStats, TowerLevelStats];
}

export interface Tower {
  id: string;
  type: TowerType;
  pos: Vec2;
  level: 1 | 2 | 3;
  aimAngleDeg: number; // 0 = +Ox, 90 = +Oy
  curvature: number; // for bcell parabolic trajectory (-0.25 .. 0.25)
  cooldown: number;
  totalInvestedAtp: number;
  kills: number;
  totalDamage: number;
  lastTargetPos: Vec2 | null;
  lastTargetDist: number | null;
  toxinDebuffTimer: number;
  pulseTimer: number;
}

export interface EnemyDefinition {
  type: EnemyType;
  name: string;
  biologySummary: string;
  counteredBy: TowerType;
  maxHp: number;
  speed: number; // world units per second
  rewardAtp: number;
  fortressDamage: number;
  radius: number; // world units
  color: string;
  accentColor: string;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  pos: Vec2;
  hp: number;
  maxHp: number;
  speed: number;
  pathDistance: number; // distance traveled along path
  radius: number;
  rewardAtp: number;
  fortressDamage: number;
  slowTimer: number;
  slowFactor: number;
  opsonizedTimer: number; // B-cell antibody mark (+25% damage taken)
  replicateTimer: number; // Virus replication countdown
  bossAbilityTimer: number; // Boss spawn/toxin pulse countdown
  isClone: boolean;
  hitFlashTimer: number;
}

export interface Projectile {
  id: string;
  towerId: string;
  towerType: TowerType;
  pos: Vec2;
  origin: Vec2;
  // For curved / linear function projectiles (B-cell)
  aimAngleRad: number;
  curvature: number;
  maxLength: number;
  traveled: number;
  speed: number;
  pierceLeft: number;
  hitEnemyIds: string[];
  // For targeted / homing projectiles (Macrophage / T-cell)
  targetId?: string;
  targetPos?: Vec2;
  damage: number;
  color: string;
  radius: number;
  trail: Vec2[];
}

export interface Particle {
  pos: Vec2;
  vel: Vec2;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingText {
  pos: Vec2;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface WaveSpawnGroup {
  enemyType: EnemyType;
  count: number;
  interval: number; // seconds between spawns
  startDelay: number; // seconds after wave start
}

export interface WaveDefinition {
  waveNumber: number;
  title: string;
  subtitle: string;
  clearBonusAtp: number;
  groups: WaveSpawnGroup[];
}

export interface ScheduledSpawn {
  time: number;
  enemyType: EnemyType;
}

export interface ImmuneMemoryEntry {
  kills: number;
  tier: 0 | 1 | 2 | 3;
}

export type ImmuneMemoryState = Record<MemoryCategory, ImmuneMemoryEntry>;

export interface WaveKnowledgeCard {
  waveNumber: number;
  title: string;
  biologyTitle: string;
  biologyInsight: string;
  mathTitle: string;
  mathInsight: string;
  tipForNext: string;
}

export interface StemMission {
  id: string;
  waveNumber: number;
  subject: 'Sinh + Toán' | 'Toán Oxy' | 'Sinh học';
  title: string;
  learningGoal: string;
  progress: number;
  target: number;
  rewardAtp: number;
  completed: boolean;
}

export interface DamageBySource {
  macrophage: number;
  bcell: number;
  tcell: number;
  hero: number;
  spells: number;
}

export interface GameStats {
  totalKills: number;
  killsByType: Record<EnemyType, number>;
  towersBuilt: number;
  totalDamageDealt: number;
  damageBySource: DamageBySource;
  virusesInterrupted: number;
  toxinsNeutralized: number;
  opsonizedHits: number;
  quadrantsUsed: number[];
  missionsCompleted: number;
  quizzesCorrectThisMatch: number;
}

export type ActiveSpellType = 'antibody_storm' | 'reinforcements';

export interface AllyBlocker {
  id: string;
  pos: Vec2;
  hp: number;
  maxHp: number;
  life: number;
  maxLife: number;
  attackCooldown: number;
  damage: number;
  inCombat: boolean;
}

export interface HeroState {
  pos: Vec2;
  targetPos: Vec2 | null;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  pose: 'idle' | 'move' | 'skill';
  attackCooldown: number;
  skillCooldown: number;
  skillAnimTimer: number;
  respawnTimer: number;
  selected: boolean;
}

export interface ShockwaveEffect {
  id: string;
  pos: Vec2;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export type SoundEvent =
  | { type: 'place' }
  | { type: 'upgrade' }
  | { type: 'sell' }
  | { type: 'shoot'; towerType: TowerType }
  | { type: 'hit'; isCounter: boolean }
  | { type: 'kill'; isBoss: boolean }
  | { type: 'memory_up' }
  | { type: 'fortress_hit' }
  | { type: 'wave_start' }
  | { type: 'victory' }
  | { type: 'defeat' };

export interface GameState {
  mode: GameMode;
  mapId: MapId;
  phase: GamePhase;
  waveIndex: number; // 0-based wave counter
  totalWaves: number | null; // null for endless
  quizUsedThisWave: boolean;
  atp: number;
  hp: number;
  maxHp: number;
  speedMultiplier: 1 | 2;
  paused: boolean;
  academicMode: boolean;
  towers: Tower[];
  enemies: Enemy[];
  projectiles: Projectile[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  spawnQueue: ScheduledSpawn[];
  waveElapsed: number;
  memory: ImmuneMemoryState;
  stats: GameStats;
  currentMission: StemMission;
  selectedTowerId: string | null;
  placingTowerType: TowerType | null;
  activeSpellTargeting: ActiveSpellType | null;
  spellCooldowns: Record<ActiveSpellType, number>;
  allies: AllyBlocker[];
  hero: HeroState;
  shockwaves: ShockwaveEffect[];
  hoverWorldPos: Vec2 | null;
  placementValid: boolean;
  lastWaveSummaryNumber: number | null;
  pendingBossQuizEnemyId: string | null;
  soundEvents: SoundEvent[];
  techBonuses: TechBonuses;
}
