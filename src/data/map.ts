import type { Tower, Vec2 } from '../game/types';
import {
  WORLD_X_MAX,
  WORLD_X_MIN,
  WORLD_Y_MAX,
  WORLD_Y_MIN,
  dist,
  distPointToSegment,
} from '../game/math';

export type MapId = 'bloodstream' | 'lymph_junction' | 'toxic_marsh';

export interface MapDefinition {
  id: MapId;
  name: string;
  regionLabel: string;
  difficultyLabel: string;
  description: string;
  accentColor: string;
  pathOuterColor: string;
  pathInnerColor: string;
  orbColor: string;
  hpMultiplier: number;
  speedMultiplier: number;
  scoreMultiplier: number;
  bonusAtpStart: number;
  specialty: 'bacteria' | 'virus' | 'toxin';
  waypoints: Vec2[];
  fortressPos: Vec2;
  spawnPos: Vec2;
  pathClearance: number;
  towerMinSpacing: number;
}

export const MAPS: Record<MapId, MapDefinition> = {
  bloodstream: {
    id: 'bloodstream',
    name: 'Cửa Ngõ Mạch Máu',
    regionLabel: 'KHU 1 · ĐƯỜNG CHỮ CHI',
    difficultyLabel: 'Dễ · ×1.0 Điểm',
    description: 'Mạch máu đỏ băng qua 4 góc phần tư Oxy — cân bằng cho người mới.',
    accentColor: '#fb7185',
    pathOuterColor: '#4c0519',
    pathInnerColor: '#be123c',
    orbColor: '#fb7185',
    hpMultiplier: 1.0,
    speedMultiplier: 1.0,
    scoreMultiplier: 1.0,
    bonusAtpStart: 0,
    specialty: 'bacteria',
    spawnPos: { x: -10, y: 3 },
    fortressPos: { x: 8.5, y: 2 },
    waypoints: [
      { x: -10, y: 3 },
      { x: -5, y: 3 },
      { x: -5, y: -3 },
      { x: 0, y: -3 },
      { x: 0, y: 3 },
      { x: 5, y: 3 },
      { x: 5, y: -2 },
      { x: 8.5, y: -2 },
      { x: 8.5, y: 2 },
    ],
    pathClearance: 0.9,
    towerMinSpacing: 1.15,
  },
  lymph_junction: {
    id: 'lymph_junction',
    name: 'Ngã Tư Bạch Huyết',
    regionLabel: 'KHU 2 · VÒNG KIM CƯƠNG',
    difficultyLabel: 'Trung bình · +20% HP · ×1.25 Điểm',
    description: 'Mạch xanh bạch huyết vòng quanh O(0,0) — tăng cường Virus tốc độ cao!',
    accentColor: '#38bdf8',
    pathOuterColor: '#0c4a6e',
    pathInnerColor: '#0284c7',
    orbColor: '#38bdf8',
    hpMultiplier: 1.2,
    speedMultiplier: 1.08,
    scoreMultiplier: 1.25,
    bonusAtpStart: 30,
    specialty: 'virus',
    spawnPos: { x: -10, y: 0 },
    fortressPos: { x: 8.5, y: 0 },
    waypoints: [
      { x: -10, y: 0 },
      { x: -5, y: 0 },
      { x: -5, y: 4 },
      { x: 3, y: 4 },
      { x: 3, y: -4 },
      { x: -2, y: -4 },
      { x: -2, y: 0 },
      { x: 8.5, y: 0 },
    ],
    pathClearance: 0.9,
    towerMinSpacing: 1.15,
  },
  toxic_marsh: {
    id: 'toxic_marsh',
    name: 'Đầm Lầy Độc Tố',
    regionLabel: 'KHU 3 · KHÚC CUA GẮT',
    difficultyLabel: 'Khó · +40% HP · ×1.5 Điểm',
    description: 'Đầm lầy tím 3 tầng gấp khúc — dày đặc Độc tố & Siêu mầm bệnh cực trâu!',
    accentColor: '#c084fc',
    pathOuterColor: '#3b0764',
    pathInnerColor: '#9333ea',
    orbColor: '#e879f9',
    hpMultiplier: 1.4,
    speedMultiplier: 1.05,
    scoreMultiplier: 1.5,
    bonusAtpStart: 60,
    specialty: 'toxin',
    spawnPos: { x: -10, y: -4 },
    fortressPos: { x: 8.5, y: 4 },
    waypoints: [
      { x: -10, y: -4 },
      { x: 6, y: -4 },
      { x: 6, y: -1 },
      { x: -6, y: -1 },
      { x: -6, y: 2 },
      { x: 6, y: 2 },
      { x: 6, y: 4 },
      { x: 8.5, y: 4 },
    ],
    pathClearance: 0.85,
    towerMinSpacing: 1.12,
  },
};

export const MAP_LIST: MapDefinition[] = [
  MAPS.bloodstream,
  MAPS.lymph_junction,
  MAPS.toxic_marsh,
];

export const DEFAULT_MAP: MapDefinition = MAPS.bloodstream;

export interface PathMetrics {
  segmentLengths: number[];
  cumulativeLengths: number[];
  totalLength: number;
}

export function computePathMetrics(waypoints: Vec2[]): PathMetrics {
  const segmentLengths: number[] = [];
  const cumulativeLengths: number[] = [0];
  let total = 0;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const len = dist(waypoints[i], waypoints[i + 1]);
    segmentLengths.push(len);
    total += len;
    cumulativeLengths.push(total);
  }

  return {
    segmentLengths,
    cumulativeLengths,
    totalLength: total,
  };
}

const METRICS_CACHE: Record<MapId, PathMetrics> = {
  bloodstream: computePathMetrics(MAPS.bloodstream.waypoints),
  lymph_junction: computePathMetrics(MAPS.lymph_junction.waypoints),
  toxic_marsh: computePathMetrics(MAPS.toxic_marsh.waypoints),
};

export const DEFAULT_PATH_METRICS = METRICS_CACHE.bloodstream;

export function getMapById(mapId: MapId): MapDefinition {
  return MAPS[mapId] ?? MAPS.bloodstream;
}

export function getPathMetrics(mapId: MapId): PathMetrics {
  return METRICS_CACHE[mapId] ?? METRICS_CACHE.bloodstream;
}

export function samplePathPosition(
  distance: number,
  mapId: MapId = 'bloodstream'
): Vec2 {
  const map = getMapById(mapId);
  const metrics = getPathMetrics(mapId);
  const waypoints = map.waypoints;

  if (distance <= 0) return { ...waypoints[0] };
  if (distance >= metrics.totalLength) {
    return { ...waypoints[waypoints.length - 1] };
  }

  for (let i = 0; i < metrics.segmentLengths.length; i++) {
    const segStart = metrics.cumulativeLengths[i];
    const segEnd = metrics.cumulativeLengths[i + 1];
    if (distance <= segEnd) {
      const t =
        metrics.segmentLengths[i] > 0
          ? (distance - segStart) / metrics.segmentLengths[i]
          : 0;
      const a = waypoints[i];
      const b = waypoints[i + 1];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
  }

  return { ...waypoints[waypoints.length - 1] };
}

export function isPlacementValid(
  pos: Vec2,
  towers: Tower[],
  mapId: MapId = 'bloodstream'
): boolean {
  const map = getMapById(mapId);
  const margin = 0.6;
  if (
    pos.x < WORLD_X_MIN + margin ||
    pos.x > WORLD_X_MAX - margin ||
    pos.y < WORLD_Y_MIN + margin ||
    pos.y > WORLD_Y_MAX - margin
  ) {
    return false;
  }

  if (dist(pos, map.fortressPos) < 1.35) {
    return false;
  }

  for (let i = 0; i < map.waypoints.length - 1; i++) {
    const d = distPointToSegment(pos, map.waypoints[i], map.waypoints[i + 1]);
    if (d < map.pathClearance) {
      return false;
    }
  }

  for (const tower of towers) {
    if (dist(pos, tower.pos) < map.towerMinSpacing) {
      return false;
    }
  }

  return true;
}
