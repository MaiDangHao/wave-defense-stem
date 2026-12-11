import type { Tower, Vec2 } from './types';

export const WORLD_X_MIN = -10;
export const WORLD_X_MAX = 10;
export const WORLD_Y_MIN = -6;
export const WORLD_Y_MAX = 6;
export const WORLD_WIDTH = WORLD_X_MAX - WORLD_X_MIN; // 20
export const WORLD_HEIGHT = WORLD_Y_MAX - WORLD_Y_MIN; // 12

export interface ViewportTransform {
  canvasWidth: number;
  canvasHeight: number;
  scale: number; // pixels per world unit
  offsetX: number; // screen X of world (0, 0)
  offsetY: number; // screen Y of world (0, 0)
}

export function computeViewport(
  canvasWidth: number,
  canvasHeight: number,
  padding = 28
): ViewportTransform {
  const usableW = Math.max(1, canvasWidth - padding * 2);
  const usableH = Math.max(1, canvasHeight - padding * 2);
  const scale = Math.min(usableW / WORLD_WIDTH, usableH / WORLD_HEIGHT);
  return {
    canvasWidth,
    canvasHeight,
    scale,
    offsetX: canvasWidth / 2,
    offsetY: canvasHeight / 2,
  };
}

export function worldToScreen(pt: Vec2, vp: ViewportTransform): Vec2 {
  return {
    x: vp.offsetX + pt.x * vp.scale,
    y: vp.offsetY - pt.y * vp.scale, // +Oy points UP in math coordinates
  };
}

export function screenToWorld(pt: Vec2, vp: ViewportTransform): Vec2 {
  return {
    x: (pt.x - vp.offsetX) / vp.scale,
    y: (vp.offsetY - pt.y) / vp.scale,
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function snapToHalfGrid(pt: Vec2): Vec2 {
  return {
    x: Math.round(pt.x * 2) / 2,
    y: Math.round(pt.y * 2) / 2,
  };
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function normalizeAngleRad(rad: number): number {
  let a = rad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

export function normalizeAngleDeg(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a <= -180) a += 360;
  return a;
}

export function dist(a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy);
}

export function distSq(a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy;
}

/**
 * Check if point lies inside circle centered at `center` with `radius`:
 * (x - a)^2 + (y - b)^2 <= R^2
 */
export function pointInCircle(pt: Vec2, center: Vec2, radius: number): boolean {
  return distSq(pt, center) <= radius * radius;
}

/**
 * Check if point lies inside a circular sector:
 * d <= R and |angle(pt - center) - aimAngle| <= sectorAngle / 2
 */
export function pointInSector(
  pt: Vec2,
  center: Vec2,
  radius: number,
  aimAngleDeg: number,
  sectorAngleDeg: number
): boolean {
  const d = dist(pt, center);
  if (d > radius) return false;
  if (d < 1e-6) return true;
  const targetAngle = Math.atan2(pt.y - center.y, pt.x - center.x);
  const diff = Math.abs(normalizeAngleRad(targetAngle - degToRad(aimAngleDeg)));
  return diff <= degToRad(sectorAngleDeg) / 2;
}

/**
 * Evaluate a point along the B-cell function trajectory in local rotated coordinates:
 * u in [0, maxLength], v(u) = curvature * u * (u - maxLength) * 0.5
 * When curvature = 0, it's a straight line ray along aimAngleRad.
 * When curvature != 0, it's a smooth parabola curving sideways and returning to the aim axis at u = maxLength.
 */
export function evalTrajectoryPoint(
  origin: Vec2,
  aimAngleRad: number,
  curvature: number,
  u: number,
  maxLength: number
): Vec2 {
  const v = curvature * u * (u - maxLength) * 0.45;
  const cos = Math.cos(aimAngleRad);
  const sin = Math.sin(aimAngleRad);
  return {
    x: origin.x + u * cos - v * sin,
    y: origin.y + u * sin + v * cos,
  };
}

export function sampleTrajectoryPoints(
  origin: Vec2,
  aimAngleDeg: number,
  curvature: number,
  maxLength: number,
  segments = 28
): Vec2[] {
  const rad = degToRad(aimAngleDeg);
  const pts: Vec2[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = (maxLength * i) / segments;
    pts.push(evalTrajectoryPoint(origin, rad, curvature, u, maxLength));
  }
  return pts;
}

/**
 * Minimum distance from point `pt` to line segment `a` -> `b`
 */
export function distPointToSegment(pt: Vec2, a: Vec2, b: Vec2): number {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-8) return dist(pt, a);
  const t = clamp(((pt.x - a.x) * abx + (pt.y - a.y) * aby) / lenSq, 0, 1);
  return Math.hypot(pt.x - (a.x + t * abx), pt.y - (a.y + t * aby));
}

export function formatSigned(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  if (rounded === 0) return '';
  return rounded > 0 ? ` - ${rounded}` : ` + ${Math.abs(rounded)}`;
}

/**
 * Generate the exact mathematical formula matching the tower's active geometry
 */
export function formatTowerFormula(tower: Tower, range: number, sectorAngleDeg?: number): string {
  const a = Math.round(tower.pos.x * 10) / 10;
  const b = Math.round(tower.pos.y * 10) / 10;
  const r = Math.round(range * 10) / 10;

  if (tower.type === 'macrophage') {
    return `(x${formatSigned(a)})² + (y${formatSigned(b)})² ≤ ${r}²`;
  }

  if (tower.type === 'tcell') {
    const alpha = Math.round(tower.aimAngleDeg);
    const theta = Math.round(sectorAngleDeg ?? 70);
    return `d ≤ ${r}, |∠v − ${alpha}°| ≤ ${theta / 2}°`;
  }

  // B-cell trajectory function
  const alpha = Math.round(tower.aimAngleDeg);
  const k = Math.round(tower.curvature * 100) / 100;
  if (Math.abs(k) < 0.01) {
    return `Tia thẳng từ (${a}, ${b}), α = ${alpha}°, L = ${r}`;
  }
  return `v(u) = ${k}·u(u − ${r})·0.45, α = ${alpha}°`;
}
